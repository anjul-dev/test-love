import { ContactSchema } from "@/shared/lib/formSchemas/contact";

type ContactFormValuesType = z.infer<typeof ContactSchema>;

type ContactInfoType = {
  mobileNumber: string;
  email1: string;
  email2: string;
};
type UpdateContactInfoType = ContactInfoType & { _id: string };
