import { TSignupForm } from "@/components/auth/SignUpForm";
import { apiSlice } from "./api";

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    signup: builder.mutation<void, TSignupForm>({
      query: (body) => ({
        url: "auth/signup",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useSignupMutation,
} = authApi;
