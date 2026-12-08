export const useCompanyIndustryHelper = () => {
  const client = useSupplierClient();
  const supplierApplicabilities = new Set(['SUPPLIER', 'BOTH']);

  const getCompanyIndustries = async () => {
    try {
      const response = await client('/api/supplier/v1/global/company-industries', { method: 'GET' });
      const industries = Array.isArray(response?.data)
        ? response.data.filter((industry) => supplierApplicabilities.has(industry.applies_to))
        : [];

      return {
        ok: true,
        data: { ...response, data: industries },
        error: null,
      };
    } catch (err) {
      return { ok: false, data: null, error: err };
    }
  };

  return {
    getCompanyIndustries,
  };
};
