import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import {
  productApplicationListQueryParamsType,
  ProductFilterType,
} from "@/types/product";

const ProductListQueryConfig = (params: ProductFilterType) => ({
  queryKey: ["products", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.product.list, {
      params,
    });
    return response.data;
  },
});

const ProductDetailsQueryConfig = (productId: string | undefined) => ({
  queryKey: ["productDetails", productId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.product.details, {
      params: { productId },
    });
    return response.data;
  },
  enabled: Boolean(productId),
  refetchOnMount: true,
});

const ProductTypesQueryConfig = {
  queryKey: ["products", "productTypes"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.product.productType);
    return response.data;
  },
};

const ProductCategoryQueryConfig = (productTypeId: string | undefined) => ({
  queryKey: ["products", "category", productTypeId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.product.categories, {
      params: { productTypeId },
    });
    return response.data;
  },
  enabled: Boolean(productTypeId), // Prevent query until ID is available
});

/**
 * Creates a product subcategory query configuration object.
 * @example
 * const config = createSubCategoryQuery('123', true)
 * // Returns a query configuration object with queryKey and queryFn properties
 * @param {string | undefined} categoryId - The ID of the category whose subcategories need to be fetched.
 * @param {boolean} hasSubCategory - Flag to enable or disable the subcategory query.
 * @returns {object} An object containing the query configuration with `queryKey`, `queryFn`, and `enabled` properties.
 * @description
 *   - Uses `axiosInstance` to perform HTTP request to fetch subcategories.
 *   - The query is enabled only if `categoryId` is provided and `hasSubCategory` is true.
 */
const ProductSubCategoryQueryConfig = (
  categoryId: string | undefined,
  hasSubCategory: boolean,
) => ({
  queryKey: ["products", "category", "subCategory", categoryId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.product.subCategories, {
      params: { categoryId },
    });
    return response.data;
  },
  enabled: Boolean(categoryId) && hasSubCategory, // Prevent query until ID is available
});

/**
 * Constructs a query object to fetch product application data based on type and category.
 * @example
 * productApplicationListQueryParamsType({productType: 'type1', productCategory: 'category1'})
 * { queryKey: ["productApplication", "type1", "category1"], queryFn: [Function: queryFn], enabled: true }
 * @param {Object} productApplicationListQueryParamsType - The query parameters object.
 * @param {string} productApplicationListQueryParamsType.productType - The type of the product.
 * @param {string} productApplicationListQueryParamsType.productCategory - The category of the product.
 * @returns {Object} Query object containing key, function, and enabled status.
 * @description
 *   - Utilizes Axios to fetch data asynchronously.
 *   - Depends on valid productType and productCategory to enable the query.
 *   - Constructs a unique query key based on input parameters.
 */
const ProductUsageListQueryConfig = ({
  productType,
  productCategory,
}: productApplicationListQueryParamsType) => ({
  queryKey: ["productApplication", productType, productCategory],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.productUsage.listForPopularApplication,
      {
        params: { productType, productCategory },
      },
    );
    return response.data;
  },
  enabled: Boolean(productType && productCategory), // Prevent query until ID is available
});

export {
  ProductListQueryConfig,
  ProductTypesQueryConfig,
  ProductCategoryQueryConfig,
  ProductSubCategoryQueryConfig,
  ProductDetailsQueryConfig,
  ProductUsageListQueryConfig,
};
