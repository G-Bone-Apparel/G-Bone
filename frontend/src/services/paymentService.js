const API_BASE_URL = import.meta.env.VITE_BASE_URL;

export const paymentService = {
  async createPaymentIntent(paymentData) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/payment/create-payment-intent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(paymentData),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create payment intent");
      }

      return await response.json();
    } catch (error) {
      console.error("Payment intent creation error:", error);
      throw error;
    }
  },

  async getUserPayments(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/payment/user/${userId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch payment history");
      }

      return await response.json();
    } catch (error) {
      console.error("Fetch payments error:", error);
      throw error;
    }
  },

  async getAllPayments() {
    try {
      const response = await fetch(`${API_BASE_URL}/payment/all`);

      if (!response.ok) {
        throw new Error("Failed to fetch all payments");
      }

      return await response.json();
    } catch (error) {
      console.error("Fetch all payments error:", error);
      throw error;
    }
  },
};
