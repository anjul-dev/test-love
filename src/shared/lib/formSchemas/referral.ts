import z from "zod";

const ReferralSchema = (name: string) => {
  return z.object({
    [name]: z.preprocess(
      (val) => {
        if (typeof val === "string") return parseFloat(val); // convert string to number
        return val;
      },
      z
        .number({ required_error: "Points are required" })
        .min(0, "Points must be positive")
        .max(10000, "Points cannot exceed 10000")
    ),
  });
};

export { ReferralSchema };
