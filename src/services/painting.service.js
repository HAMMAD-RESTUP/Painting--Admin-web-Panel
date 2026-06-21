

import api from "../lib/api.js";

export const getAdminPaintings = async (params = {}) => {
  const response = await api.get(
    "/painting/get-all",
    {
      params,
    }
  );

  return response.data;
};

export const getAdminPaintingById = async (id) => {
  const response = await api.get(
    `/painting/get-one/${id}`
  );

  return response.data;
};

export const createPainting = async (formData) => {
  const response = await api.post(
    "/painting/create",
    formData
  );

  return response.data;
};

export const updatePainting = async ({
  id,
  formData,
}) => {
  const response = await api.patch(
    `/painting/update/${id}`,
    formData
  );

  return response.data;
};

export const deletePainting = async (id) => {
  const response = await api.delete(
    `/painting/delete/${id}`
  );

  return response.data;
};

export const getPaintingCategories = async () => {
  const response = await api.get(
    "/category/get-all"
  );

  const responseData = response.data;

  let categories = [];

  if (Array.isArray(responseData)) {
    categories = responseData;
  } else if (
    Array.isArray(responseData?.data)
  ) {
    categories = responseData.data;
  } else if (
    Array.isArray(
      responseData?.data?.categories
    )
  ) {
    categories =
      responseData.data.categories;
  } else if (
    Array.isArray(
      responseData?.categories
    )
  ) {
    categories =
      responseData.categories;
  }

  return categories.filter(
    (category) =>
      category.type === "painting"
  );
};