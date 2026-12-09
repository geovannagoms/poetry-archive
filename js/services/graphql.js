import { nhost } from "../config/nhost.js";

export async function graphqlRequest(query, variables = {}) {
  try {
    const response = await nhost.graphql.request({
      query,
      variables,
    });

    const { data, errors } = response.body || {};

    if (errors?.length) {
      throw new Error(errors.map((error) => error.message).join("\n"));
    }

    return data;
  } catch (error) {
    console.error("Erro na comunicação com o Nhost:", error);
    throw error;
  }
}
