import React, { useMemo, useState } from "react";

const defaultTaxes = [
  { id: 1, name: "SGST", percentage: "", applicableOn: "" },
  { id: 2, name: "CGST", percentage: "", applicableOn: "" },
  { id: 3, name: "IGST", percentage: "", applicableOn: "" },
  { id: 4, name: "UTGST", percentage: "", applicableOn: "" },
];

const TaxProfileForm = ({ onSuccess, onCancel, initialData = null }) => {
  const initialState = useMemo(
    () => ({
      taxProfile: initialData?.taxProfile || "",
      totalTaxPercentage:
        initialData?.totalTaxPercentage?.toString?.() || initialData?.taxPercentage?.toString?.() || "",
      taxes:
        (Array.isArray(initialData?.taxes) && initialData.taxes.length > 0
          ? initialData.taxes
          : defaultTaxes).map((t, idx) => ({
          id: t.id ?? idx + 1,
          name: t.name ?? defaultTaxes[idx]?.name ?? "",
          percentage: t.percentage?.toString?.() || "",
          applicableOn: t.applicableOn || "",
        })),
    }),
    [initialData]
  );

  const [formData, setFormData] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleTopFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTaxChange = (taxId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      taxes: prev.taxes.map((tax) => (tax.id === taxId ? { ...tax, [field]: value } : tax)),
    }));
  };

  const validate = () => {
    if (!formData.taxProfile.trim()) return "Tax Profile is required";
    if (formData.totalTaxPercentage === "") return "Total Tax Percentage is required";
    const total = Number(formData.totalTaxPercentage);
    if (Number.isNaN(total) || total < 0) return "Total Tax Percentage must be a non-negative number";

    for (const tax of formData.taxes) {
      if (tax.percentage !== "") {
        const p = Number(tax.percentage);
        if (Number.isNaN(p) || p < 0) return `Invalid percentage for ${tax.name}`;
      }
      if (tax.applicableOn && !["Product", "Service", "Both"].includes(tax.applicableOn)) {
        return `Invalid applicableOn for ${tax.name}`;
      }
    }
    return "";
  };

  const handleSubmit = async () => {
    setError("");
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        taxProfile: formData.taxProfile.trim(),
        totalTaxPercentage: Number(formData.totalTaxPercentage),
        taxes: formData.taxes.map((t) => ({
          name: t.name,
          percentage: t.percentage === "" ? null : Number(t.percentage),
          applicableOn: t.applicableOn || null,
        })),
      };
      await onSuccess?.(payload);
    } catch (err) {
      setError(err?.message || "Failed to save");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-2">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">{initialData ? "Edit Tax Profile" : "Add Tax Profile"}</h3>
      </div>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tax Profile</label>
          <input
            type="text"
            name="taxProfile"
            value={formData.taxProfile}
            onChange={handleTopFieldChange}
            placeholder="Enter Tax"
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Total Tax Percentage</label>
          <input
            type="number"
            step="0.01"
            min="0"
            name="totalTaxPercentage"
            value={formData.totalTaxPercentage}
            onChange={handleTopFieldChange}
            placeholder="Enter total tax percentage"
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="mt-6">
        <div className="grid grid-cols-3 gap-3 mb-2 text-sm font-medium text-gray-700">
          <div>Tax</div>
          <div>Percentage</div>
          <div>Applicable On</div>
        </div>

        {formData.taxes.map((tax) => (
          <div key={tax.id} className="grid grid-cols-3 gap-3 mb-3 items-center">
            <input
              type="text"
              value={tax.name}
              readOnly
              className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 text-gray-700"
            />

            <input
              type="number"
              step="0.01"
              min="0"
              value={tax.percentage}
              onChange={(e) => handleTaxChange(tax.id, "percentage", e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <select
              value={tax.applicableOn}
              onChange={(e) => handleTaxChange(tax.id, "applicableOn", e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">---select---</option>
              <option value="Product">Product</option>
              <option value="Service">Service</option>
              <option value="Both">Both</option>
            </select>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-60"
          disabled={submitting}
        >
          {submitting ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default TaxProfileForm;