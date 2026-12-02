import { setIn, type FormikErrors } from "formik";
import { type ZodTypeAny } from "zod";

export const makeFormikValidate = <T>(schema: ZodTypeAny) => {
  return (values: T) => {
    const result = schema.safeParse(values);
    if (result.success) {
      return {};
    }

    let errors: FormikErrors<T> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.join(".");
      errors = setIn(errors, path, issue.message);
    }
    return errors;
  };
};
