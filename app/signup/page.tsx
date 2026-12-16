// import type { Metadata } from "next";
// import Link from "next/link";
// import { SignupForm } from "@/components/auth/SignupForm";
// import { Container } from "@/components/layout/Container";
// import { getSession } from "@/lib/admin-auth";
// import { homeForRole } from "@/lib/roles";
// import { pageMetadata } from "@/lib/seo";
// import { redirect } from "next/navigation";

// export const metadata: Metadata = pageMetadata({
//   title: "Create account",
//   description:
//     "Register a Tensorafrica account as a client, developer, buyer or investor to access your dashboard.",
//   path: "/signup",
// });

// export const dynamic = "force-dynamic";

// export default async function SignupPage() {
//   const session = await getSession();
//   if (session) redirect(homeForRole(session.user.role));

//   return (
//     <section className="bg-ivory py-20 text-navy">
//       <Container className="max-w-md">
//         <Link href="/" className="text-sm font-medium text-forest">
//           ← Tensorafrica
//         </Link>
//         <h1 className="mt-6 text-3xl font-semibold">Create your account</h1>
//         <p className="mt-2 text-navy/70">
//           Choose the account type that fits how you will use the platform.
//         </p>
//         <div className="mt-8">
//           <SignupForm />
//         </div>
//       </Container>
//     </section>
//   );
// }


import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignupFlow } from "@/components/auth/SignupForm";
import { getSession } from "@/lib/admin-auth";
import { homeForRole } from "@/lib/roles";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Create account",
  description:
    "Register a Tensorafrica account in three steps to access your dashboard.",
  path: "/signup",
});

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const session = await getSession();
  if (session) redirect(homeForRole(session.user.role));

  // The flow renders its own full-screen split layout (form + showcase panel),
  // so it is not wrapped in <Container>.
  return <SignupFlow />;
}