// eras.js — gerenciamento das eras pelo PostgreSQL via Nhost.

import { graphqlRequest } from "./graphql.js";

// Campos compartilhados pelas consultas
const ERA_FIELDS = `
  id
  name
  description
  start_date
  end_date
  color
  created_at
  updated_at
`;

export async function getAll() {
  const data = await graphqlRequest(`
    query GetEras {
      eras(order_by: [
        { start_date: asc_nulls_last },
        { name: asc }
      ]) {
        ${ERA_FIELDS}
      }
    }
  `);

  return data.eras;
}

export async function getById(id) {
  const data = await graphqlRequest(
    `
    query GetEra($id: uuid!) {
      eras_by_pk(id: $id) {
        ${ERA_FIELDS}
      }
    }
  `,
    { id },
  );

  return data.eras_by_pk;
}

export async function save(data) {
  const values = {
    name: data.name,
    description: data.description ?? "",
    start_date: data.start_date || null,
    end_date: data.end_date || null,
    color: data.color,
  };

  // Atualiza uma era existente
  if (data.id) {
    const result = await graphqlRequest(
      `
      mutation UpdateEra($id: uuid!, $set: eras_set_input!) {
        update_eras_by_pk(
          pk_columns: { id: $id },
          _set: $set
        ) {
          ${ERA_FIELDS}
        }
      }
    `,
      {
        id: data.id,
        set: values,
      },
    );

    if (!result.update_eras_by_pk) {
      throw new Error("Não foi possível atualizar a era.");
    }

    return result.update_eras_by_pk;
  }

  // Cria uma nova era
  const result = await graphqlRequest(
    `
    mutation CreateEra($object: eras_insert_input!) {
      insert_eras_one(object: $object) {
        ${ERA_FIELDS}
      }
    }
  `,
    {
      object: values,
    },
  );

  if (!result.insert_eras_one) {
    throw new Error("Não foi possível criar a era.");
  }

  return result.insert_eras_one;
}

export async function remove(id) {
  const result = await graphqlRequest(
    `
    mutation DeleteEra($id: uuid!) {
      delete_eras_by_pk(id: $id) {
        id
      }
    }
  `,
    { id },
  );

  if (!result.delete_eras_by_pk) {
    throw new Error("Não foi possível excluir a era.");
  }

  return result.delete_eras_by_pk;
}
