// poems.js — gerenciamento dos poemas pelo Nhost.
// Os poemas ficam na tabela "poems".
// Categorias e palavras-chave ficam nas tabelas associativas.
//
// Editar um poema e registrar sua versão anterior acontecem
// na mesma mutation. Assim, ou tudo dá certo, ou nada muda.

import { graphqlRequest } from "./graphql.js";

export const STATUS_LABELS = {
  rascunho: "Rascunho",
  concluido: "Concluído",
  arquivado: "Arquivado",
};

const POEM_FIELDS = `
  id
  title
  original_date
  status
  content
  era_id
  collection_id
  created_at
  updated_at
`;

// Busca as relações de categorias e palavras-chave dos poemas.
async function getRelations(poemIds) {
  if (!poemIds.length) {
    return {
      categories: [],
      tags: [],
    };
  }

  const [categoryData, tagData] = await Promise.all([
    graphqlRequest(
      `
      query GetPoemCategories($ids: [uuid!]!) {
        poem_categories(
          where: { poem_id: { _in: $ids } }
        ) {
          poem_id
          category_id
        }
      }
      `,
      { ids: poemIds },
    ),

    graphqlRequest(
      `
      query GetPoemTags($ids: [uuid!]!) {
        poem_tags(
          where: { poem_id: { _in: $ids } }
        ) {
          poem_id
          tag_id
        }
      }
      `,
      { ids: poemIds },
    ),
  ]);

  return {
    categories: categoryData.poem_categories,
    tags: tagData.poem_tags,
  };
}

// Adiciona as listas de ids aos objetos dos poemas.
function attachRelations(poems, relations) {
  return poems.map((poem) => ({
    ...poem,

    category_ids: relations.categories
      .filter((item) => item.poem_id === poem.id)
      .map((item) => item.category_id),

    tag_ids: relations.tags
      .filter((item) => item.poem_id === poem.id)
      .map((item) => item.tag_id),
  }));
}

// Busca todos os poemas.
export async function getAll() {
  const data = await graphqlRequest(`
    query GetPoems {
      poems {
        ${POEM_FIELDS}
      }
    }
  `);

  const poems = data.poems;

  if (!poems.length) {
    return [];
  }

  const relations = await getRelations(poems.map((poem) => poem.id));

  return attachRelations(poems, relations).sort(compareChronologically);
}

// Busca um poema pelo id.
export async function getById(id) {
  const data = await graphqlRequest(
    `
    query GetPoem($id: uuid!) {
      poems_by_pk(id: $id) {
        ${POEM_FIELDS}
      }
    }
    `,
    { id },
  );

  const poem = data.poems_by_pk;

  if (!poem) {
    return null;
  }

  const relations = await getRelations([poem.id]);

  return attachRelations([poem], relations)[0];
}

// Monta os trechos da mutation que gravam as relações de um poema.
function buildRelationParts(poemId, categoryIds, tagIds) {
  const declarations = [];
  const fields = [];
  const variables = {};

  if (categoryIds.length) {
    declarations.push("$categories: [poem_categories_insert_input!]!");

    fields.push(`
      insert_poem_categories(objects: $categories) {
        affected_rows
      }
    `);

    variables.categories = [...new Set(categoryIds)].map((categoryId) => ({
      poem_id: poemId,
      category_id: categoryId,
    }));
  }

  if (tagIds.length) {
    declarations.push("$tags: [poem_tags_insert_input!]!");

    fields.push(`
      insert_poem_tags(objects: $tags) {
        affected_rows
      }
    `);

    variables.tags = [...new Set(tagIds)].map((tagId) => ({
      poem_id: poemId,
      tag_id: tagId,
    }));
  }

  return { declarations, fields, variables };
}

// Cria uma fotografia dos dados do poema antes da edição.
function createSnapshot(poem) {
  return {
    title: poem.title,
    original_date: poem.original_date,
    status: poem.status,
    content: poem.content,
    era_id: poem.era_id,
    collection_id: poem.collection_id,
    category_ids: [...(poem.category_ids || [])],
    tag_ids: [...(poem.tag_ids || [])],
  };
}

// Atualiza o poema, registra a versão anterior e troca as relações.
// Todas as operações acontecem na mesma transação do Hasura.
async function updatePoem(id, values, categoryIds, tagIds, previousPoem) {
  const relations = buildRelationParts(id, categoryIds, tagIds);

  const declarations = [
    "$id: uuid!",
    "$set: poems_set_input!",
    "$version: poem_versions_insert_input!",
    ...relations.declarations,
  ].join(", ");

  const result = await graphqlRequest(
    `
    mutation UpdatePoem(${declarations}) {
      insert_poem_versions_one(object: $version) {
        id
      }

      update_poems_by_pk(
        pk_columns: { id: $id },
        _set: $set
      ) {
        id
      }

      delete_poem_categories(
        where: { poem_id: { _eq: $id } }
      ) {
        affected_rows
      }

      delete_poem_tags(
        where: { poem_id: { _eq: $id } }
      ) {
        affected_rows
      }

      ${relations.fields.join("\n")}
    }
    `,
    {
      id,
      set: values,
      version: {
        poem_id: id,
        snapshot: createSnapshot(previousPoem),
      },
      ...relations.variables,
    },
  );

  if (!result.insert_poem_versions_one) {
    throw new Error("Não foi possível registrar a versão anterior.");
  }

  if (!result.update_poems_by_pk) {
    throw new Error("Não foi possível atualizar o poema.");
  }

  return result.update_poems_by_pk;
}

// Cria o poema e depois grava as relações.
// Se a gravação das relações falhar, o poema recém-criado é apagado.
async function createPoem(values, categoryIds, tagIds) {
  const result = await graphqlRequest(
    `
    mutation CreatePoem($object: poems_insert_input!) {
      insert_poems_one(object: $object) {
        id
      }
    }
    `,
    { object: values },
  );

  const poem = result.insert_poems_one;

  if (!poem) {
    throw new Error("Não foi possível criar o poema.");
  }

  const relations = buildRelationParts(poem.id, categoryIds, tagIds);

  if (!relations.fields.length) {
    return poem;
  }

  try {
    await graphqlRequest(
      `
      mutation SavePoemRelations(${relations.declarations.join(", ")}) {
        ${relations.fields.join("\n")}
      }
      `,
      relations.variables,
    );
  } catch (error) {
    try {
      await remove(poem.id);
    } catch (cleanupError) {
      console.error(
        "Não foi possível desfazer a criação do poema:",
        cleanupError,
      );
    }

    throw error;
  }

  return poem;
}

// Cria ou atualiza um poema.
export async function save(data) {
  const values = {
    title: data.title,
    original_date: data.original_date,
    status: data.status,
    content: data.content,
    era_id: data.era_id || null,
    collection_id: data.collection_id || null,
  };

  const categoryIds = data.category_ids || [];
  const tagIds = data.tag_ids || [];

  let poem;

  if (data.id) {
    const previousPoem = await getById(data.id);

    if (!previousPoem) {
      throw new Error(
        "O poema que você está tentando editar não foi encontrado.",
      );
    }

    poem = await updatePoem(data.id, values, categoryIds, tagIds, previousPoem);
  } else {
    poem = await createPoem(values, categoryIds, tagIds);
  }

  return getById(poem.id);
}

// Exclui um poema e suas relações, tudo em uma transação.
// O histórico também será excluído pelo ON DELETE CASCADE do banco.
export async function remove(id) {
  const result = await graphqlRequest(
    `
    mutation DeletePoem($id: uuid!) {
      delete_poem_categories(
        where: { poem_id: { _eq: $id } }
      ) {
        affected_rows
      }

      delete_poem_tags(
        where: { poem_id: { _eq: $id } }
      ) {
        affected_rows
      }

      delete_poems_by_pk(id: $id) {
        id
      }
    }
    `,
    { id },
  );

  if (!result.delete_poems_by_pk) {
    throw new Error("Não foi possível excluir o poema.");
  }

  return result.delete_poems_by_pk;
}

// Ordem cronológica pela data em que o poema foi escrito.
export function compareChronologically(a, b) {
  return (
    a.original_date.localeCompare(b.original_date) ||
    a.created_at.localeCompare(b.created_at)
  );
}

// Desvincula uma era de todos os poemas que a utilizam.
export async function clearEra(eraId) {
  await graphqlRequest(
    `
    mutation ClearEra($eraId: uuid!) {
      update_poems(
        where: { era_id: { _eq: $eraId } },
        _set: { era_id: null }
      ) {
        affected_rows
      }
    }
    `,
    { eraId },
  );
}

// Remove a referência de uma categoria, palavra-chave ou coleção.
export async function removeReference(field, id) {
  if (field === "category_ids") {
    await graphqlRequest(
      `
      mutation RemoveCategoryReference($id: uuid!) {
        delete_poem_categories(
          where: { category_id: { _eq: $id } }
        ) {
          affected_rows
        }
      }
      `,
      { id },
    );

    return;
  }

  if (field === "tag_ids") {
    await graphqlRequest(
      `
      mutation RemoveTagReference($id: uuid!) {
        delete_poem_tags(
          where: { tag_id: { _eq: $id } }
        ) {
          affected_rows
        }
      }
      `,
      { id },
    );

    return;
  }

  if (field === "collection_id") {
    await graphqlRequest(
      `
      mutation RemoveCollectionReference($id: uuid!) {
        update_poems(
          where: { collection_id: { _eq: $id } },
          _set: { collection_id: null }
        ) {
          affected_rows
        }
      }
      `,
      { id },
    );

    return;
  }

  throw new Error("Tipo de referência desconhecido.");
}
