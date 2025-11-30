import { SignUpForm } from '@/components/auth/SignUpForm'
import { headers } from "next/headers";

async function RegisterPage() {
  const headersList = await headers();
  const referer = headersList.get("referer");
  return (
    <SignUpForm referer={referer} />
  )
}

export default RegisterPage