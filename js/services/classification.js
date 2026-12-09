import { graphqlRequest } from "./graphql.js";

// Configuração das três tabelas
const CONFIG = {
  categories: {
    table: "categories",
    fields: `
      id
      name
      description
      created_at
      updated_at
    `,
    hasDescription: true,
  },

  tags: {
    table: "tags",
    fields: `
      id
      name
      created_at
      updated_at
    `,
    hasDescription: false,
  },

  collections: {
    table: "collections",
    fields: `
      id
      name
      description
      created_at
      updated_at
    `,
    hasDescription: true,
  },
};

function createStore(type) {
  const config = CONFIG[type];
  const table = config.table;
  const fields = config.fields;

  async function getAll() {
    const data = await graphqlRequest(`
      query GetItems {
        ${table}(order_by: { name: asc }) {
          ${fields}
        }
      }
    `);

    return data[table];
  }

  async function getById(id) {
    const data = await graphqlRequest(
      `
      query GetItem($id: uuid!) {
        ${table}_by_pk(id: $id) {
          ${fields}
        }
      }
    `,
      { id },
    );

    return data[`${table}_by_pk`];
  }

  async function save(item) {
    const values = {
      name: item.name,
    };

    if (config.hasDescription) {
      values.description = item.description ?? "";
    }

    if (item.id) {
      const data = await graphqlRequest(
        `
        mutation UpdateItem($id: uuid!, $set: ${table}_set_input!) {
          update_${table}_by_pk(
            pk_columns: { id: $id },
            _set: $set
          ) {
            ${fields}
          }
        }
      `,
        {
          id: item.id,
          set: values,
        },
      );

      const updated = data[`update_${table}_by_pk`];

      if (!updated) {
        throw new Error("Não foi possível atualizar o registro.");
      }

      return updated;
    }

    const data = await graphqlRequest(
      `
      mutation CreateItem($object: ${table}_insert_input!) {
        insert_${table}_one(object: $object) {
          ${fields}
        }
      }
    `,
      {
        object: values,
      },
    );

    const created = data[`insert_${table}_one`];

    if (!created) {
      throw new Error("Não foi possível criar o registro.");
    }

    return created;
  }

  async function remove(id) {
    const data = await graphqlRequest(
      `
      mutation DeleteItem($id: uuid!) {
        delete_${table}_by_pk(id: $id) {
          id
        }
      }
    `,
      { id },
    );

    const deleted = data[`delete_${table}_by_pk`];

    if (!deleted) {
      throw new Error("Não foi possível excluir o registro.");
    }

    return deleted;
  }

  return {
    getAll,
    getById,
    save,
    remove,
  };
}

export const categories = createStore("categories");
export const tags = createStore("tags");
export const collections = createStore("collections");
