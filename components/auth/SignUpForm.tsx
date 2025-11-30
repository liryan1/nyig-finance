'use client';

import { LogoWithText } from "@/components/labels/Logo";
import { Spinner } from "@/components/labels/Spinner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useSignupMutation } from "@/rtk/authSlice";
import { zodResolver } from '@hookform/resolvers/zod';
import { SquarePenIcon } from "lucide-react";
import { signIn, useSession } from 'next-auth/react';
import { redirect, useRouter } from 'next/navigation';
import { useEffect } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { Input } from "../ui/input";

const formSchema = z.object({
  name: z.string().min(3, {
    message: "Name must be at least 3 characters"
  }),
  email: z.email({
    message: "Please enter a valid email address"
  }),
  password: z.string().min(8, {
    message: "Password must be at least 8 characters"
  }),
})
export type TSignupForm = z.infer<typeof formSchema>;

const defaultValues = {
  name: '',
  email: '',
  password: '',
}

export function SignUpForm({ referer }: { referer?: string | null }) {
  const [signup, { isLoading }] = useSignupMutation();
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.status === 'authenticated') {
      redirect("/")
    }
  }, [session?.status, router])

  const form = useForm<TSignupForm>({
    resolver: zodResolver(formSchema),
    defaultValues,
  })

  const onSubmit: SubmitHandler<TSignupForm> = async (data) => {
    const signUpAndSignIn = async () => {
      const signupResponse = await signup(data);
      if (!signupResponse) {
        throw Error("Unknown Error");
      } else if (signupResponse.error) {
        const error = signupResponse.error as any;
        if (error.data) {
          form.setError("root", { message: error.data.message });
          throw Error(`Sign up failed due to: ${error.data.message}`);
        } else {
          throw Error("Sign up failed");
        }
      }

      const signinResponse = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (signinResponse?.error) {
        throw Error(
          "Sign up successful, but auto login failed. Please log in manually.",
        );
      }
      if (referer) {
        window.location.href = referer;
      }
    };
    toast.promise(signUpAndSignIn, {
      loading: "Loading...",
      success: "Sign up successful",
      error: (err) => err.data?.message,
    });
  }

  const buttonIcon = isLoading ? <Spinner className="h-4 w-4" />
    : <SquarePenIcon className="h-4 w-4" />

  return (
    <div className="my-16 sm:mx-auto sm:w-full sm:max-w-md">
      <div className="bg-white px-4 py-8 shadow sm:rounded-lg sm:px-10">
        <div className="pb-6 sm:mx-auto sm:w-full sm:max-w-md">
          <LogoWithText text="NYIG" school="Learn" />
        </div>
        <div className='pb-6'>
          <p className='text-2xl'>
            Sign Up
          </p>
          <p className='text-base text-gray-500'>to create an account and learn</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              disabled={isLoading}
              className="w-full"
              type="submit"
            >
              Register
              {buttonIcon}
            </Button>
          </form>
        </Form>

        <div className="flex gap-2 justify-center text-sm mt-6 px-2 align-middle text-gray-600">
          <div className="flex items-center">
            Already have an account?
          </div>
          <Button variant="link" onClick={() => router.push("/login")}>
            Sign in
          </Button>
        </div>
      </div>
    </div>
  )
}
