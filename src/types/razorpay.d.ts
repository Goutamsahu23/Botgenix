declare module "razorpay" {
  type RazorpayOrder = {
    id: string;
    amount: number | string;
    currency: string;
    receipt?: string;
    status?: string;
  };

  type CreateOrderInput = {
    amount: number;
    currency: string;
    receipt?: string;
    notes?: Record<string, string>;
  };

  class Razorpay {
    constructor(options: { key_id: string; key_secret: string });
    orders: {
      create: (input: CreateOrderInput) => Promise<RazorpayOrder>;
    };
  }

  export default Razorpay;
}
