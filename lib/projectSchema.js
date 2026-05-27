import z from "zod";

const projectSchema = z.object({
  name: z.string().min(3, "Project name must be at least 3 characters"),
  key: z
    .string()
    .min(2, "Min 2 characters")
    .max(5, "Max 5 characters")
    .regex(/^[A-Z]+$/, "Uppercase letters only"),
  description: z.string().min(10, "At least 10 characters"),
});

export default projectSchema;