// poemVersions.js — gerenciamento do histórico de versões dos poemas.
// Cada versão guarda uma fotografia completa do poema em JSONB.

import { graphqlRequest } from "./graphql.js";

// Busca todas as versões de um poema.
export async function getAll(poemId) {
  const data = await graphqlRequest(
    `
    query GetPoemVersions($poemId: uuid!) {
      poem_versions(
        where: { poem_id: { _eq: $poemId } }
        order_by: { created_at: desc }
      ) {
        id
        poem_id
        snapshot
        created_at
      }
    }
    `,
    { poemId },
  );

  return data.poem_versions;
}

// Busca uma versão específica pelo id.
export async function getById(id) {
  const data = await graphqlRequest(
    `
    query GetPoemVersion($id: uuid!) {
      poem_versions_by_pk(id: $id) {
        id
        poem_id
        snapshot
        created_at
      }
    }
    `,
    { id },
  );

  return data.poem_versions_by_pk;
}

// Registra uma fotografia do estado atual do poema.
export async function create(poem) {
  if (!poem?.id) {
    throw new Error("Não é possível registrar uma versão sem um poema.");
  }

  const snapshot = {
    title: poem.title,
    original_date: poem.original_date,
    status: poem.status,
    content: poem.content,
    era_id: poem.era_id,
    collection_id: poem.collection_id,
    category_ids: [...(poem.category_ids || [])],
    tag_ids: [...(poem.tag_ids || [])],
  };

  const data = await graphqlRequest(
    `
    mutation CreatePoemVersion($object: poem_versions_insert_input!) {
      insert_poem_versions_one(object: $object) {
        id
        poem_id
        snapshot
        created_at
      }
    }
    `,
    {
      object: {
        poem_id: poem.id,
        snapshot,
      },
    },
  );

  if (!data.insert_poem_versions_one) {
    throw new Error("Não foi possível registrar a versão do poema.");
  }

  return data.insert_poem_versions_one;
}

// Exclui uma versão específica do histórico.
export async function remove(id) {
  const data = await graphqlRequest(
    `
    mutation DeletePoemVersion($id: uuid!) {
      delete_poem_versions_by_pk(id: $id) {
        id
      }
    }
    `,
    { id },
  );

  if (!data.delete_poem_versions_by_pk) {
    throw new Error("Não foi possível excluir a versão.");
  }

  return data.delete_poem_versions_by_pk;
}
