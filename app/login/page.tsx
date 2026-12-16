// import type { Metadata } from "next";
// import Link from "next/link";
// import { LoginForm } from "@/components/auth/LoginForm";
// import { Container } from "@/components/layout/Container";
// import { getSession } from "@/lib/admin-auth";
// import { homeForRole } from "@/lib/roles";
// import { pageMetadata } from "@/lib/seo";
// import { redirect } from "next/navigation";

// export const metadata: Metadata = pageMetadata({
//   title: "Sign in",
//   description: "Sign in to your Tensorafrica account.",
//   path: "/login",
// });

// // Session-dependent — never bake the signed-in state into a build.
// export const dynamic = "force-dynamic";

// export default async function LoginPage() {
//   const session = await getSession();
//   if (session) redirect(homeForRole(session.user.role));

//   return (
//     <section className="bg-ivory py-20 text-navy">
//       <Container className="max-w-md">
//         <Link href="/" className="text-sm font-medium text-forest">
//           ← Tensorafrica
//         </Link>
//         <h1 className="mt-6 text-3xl font-semibold">Sign in</h1>
//         <p className="mt-2 text-navy/70">
//           Access your dashboard, projects and messages.
//         </p>
//         <div className="mt-8">
//           <LoginForm />
//         </div>
//       </Container>
//     </section>
//   );
// }


// import type { Metadata } from "next";
// import Link from "next/link";
// import { redirect } from "next/navigation";
// import { LoginForm } from "@/components/auth/LoginForm";
// import { getSession } from "@/lib/admin-auth";
// import { homeForRole } from "@/lib/roles";
// import { pageMetadata } from "@/lib/seo";

// export const metadata: Metadata = pageMetadata({
//   title: "Sign in",
//   description: "Sign in to your Tensorafrica account.",
//   path: "/login",
// });

// // Session-dependent — never bake the signed-in state into a build.
// export const dynamic = "force-dynamic";

// export default async function LoginPage() {
//   const session = await getSession();
//   if (session) redirect(homeForRole(session.user.role));

//   return (
//     <div className="fixed inset-0 z-[100] grid overflow-y-auto bg-white text-[#14212F] lg:grid-cols-[49%_51%]">
//       <section className="relative flex min-h-screen flex-col px-6">
//         <div aria-hidden className="pointer-events-none absolute left-0 top-0 h-56 w-60 [background:repeating-radial-gradient(circle_at_40px_20px,transparent_0_23px,rgba(20,33,47,.06)_23px_24px)] [mask-image:linear-gradient(135deg,black,transparent_80%)]" />
//         <Link href="/" className="relative mt-6 self-start text-lg font-bold">Tensorafrica</Link>

//         <div className="relative m-auto w-full max-w-[15rem] py-10 sm:max-w-[240px]">
//           <h1 className="text-2xl font-bold">Login</h1>
//           <p className="mb-7 mt-2 text-xs text-[#14212F]/60">Welcome back! Please enter your details.</p>
//           {/* Styles the fields and button inside the existing form */}
//           <div className="text-xs [&_button[type=submit]]:w-full [&_button[type=submit]]:rounded-full [&_button[type=submit]]:bg-gradient-to-r [&_button[type=submit]]:from-[#14212F] [&_button[type=submit]]:to-[#3B5A49] [&_input:not([type=checkbox])]:rounded-full [&_input:not([type=checkbox])]:px-4">
//             <LoginForm />
//           </div>
//           <p className="mt-6 text-center text-xs">
//             Don’t have an account? <Link href="/signup" className="font-semibold text-[#3B5A49]">Sign up here</Link>
//           </p>
//         </div>

//         <footer className="relative border-t border-[#14212F]/10 py-4 text-xs text-[#14212F]/60">
//           <p className="border-b border-[#14212F]/10 pb-3 text-center"><Link href="/contact">Contact us</Link></p>
//           <div className="flex justify-between pt-3">
//             <span>© {new Date().getFullYear()} Tensorafrica</span>
//             <span className="flex gap-4">
//               <Link href="/terms">Terms</Link>
//               <Link href="/privacy">Privacy</Link>
//             </span>
//           </div>
//         </footer>
//       </section>

//       <aside className="m-2 hidden flex-col items-center rounded-xl bg-[#14212F] px-10 py-16 text-center text-white lg:flex">
//         {/* Layered preview cards */}
//         <div aria-hidden className="relative mt-10 h-72 w-full max-w-lg text-left text-[#14212F]">
//           <div className="absolute inset-x-0 bottom-5 top-12 rounded-lg bg-white/20" />
//           <div className="absolute inset-x-3 bottom-8 top-16 rounded bg-white p-4">
//             <p className="font-bold">Your software projects</p>
//             <div className="mt-6 space-y-3">
//               {["w-3/4", "w-1/2", "w-2/3"].map((w) => (
//                 <div key={w} className={`h-3 rounded-full bg-[#14212F]/10 ${w}`} />
//               ))}
//             </div>
//           </div>
//           <div className="absolute left-0 top-0 w-40 rounded-lg bg-[#F0EEE9] p-3 shadow-lg">
//             <p className="text-xs">Marketplace</p>
//             <p className="text-2xl font-bold">Sell</p>
//           </div>
//           <div className="absolute bottom-0 right-0 w-40 rounded-lg bg-[#F0EEE9] p-3 shadow-lg">
//             <p className="text-xs">Developers</p>
//             <p className="text-2xl font-bold">Collaborate</p>
//           </div>
//         </div>

//         <h2 className="mt-8 font-bold">Build software together</h2>
//         <p className="mt-2 max-w-sm text-sm text-white/80">Create projects, list what you have built and find people to work with.</p>
//         <h2 className="mt-8 text-lg font-bold">Showcase your work</h2>
//         <p className="mt-3 max-w-sm text-sm text-white/80">Tensorafrica brings developers, buyers and projects together in one place.</p>
//       </aside>
//     </div>
//   );
// }



import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSession } from "@/lib/admin-auth";
import { homeForRole } from "@/lib/roles";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sign in",
  description: "Sign in to your Tensorafrica account.",
  path: "/login",
});

// Session-dependent — never bake the signed-in state into a build.
export const dynamic = "force-dynamic";

/*
 * LoginForm is styled from here with arbitrary variants so its logic is untouched.
 * Each variant targets an element inside the form and outranks its own classes.
 */
const formSkin = [
  // labels
  "[&_label]:mb-2 [&_label]:block [&_label]:text-[17px] [&_label]:font-medium [&_label]:text-slate-900",
  // text inputs: pill fields
  "[&_input:not([type=checkbox])]:h-[65px] [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:rounded-full",
  "[&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-slate-200 [&_input:not([type=checkbox])]:bg-white",
  "[&_input:not([type=checkbox])]:px-6 [&_input:not([type=checkbox])]:text-[19px] [&_input:not([type=checkbox])]:text-[#0B2A7B]",
  "[&_input:not([type=checkbox])]:placeholder:text-slate-400 [&_input:not([type=checkbox]):focus]:border-[#1F7BF2]",
  "[&_input:not([type=checkbox]):focus]:ring-2 [&_input:not([type=checkbox]):focus]:ring-[#1F7BF2]/20",
  // submit
  "[&_button[type=submit]]:mt-6 [&_button[type=submit]]:h-[64px] [&_button[type=submit]]:w-full [&_button[type=submit]]:rounded-full",
  "[&_button[type=submit]]:bg-gradient-to-r [&_button[type=submit]]:from-[#0B2A7B] [&_button[type=submit]]:to-[#1F7BF2]",
  "[&_button[type=submit]]:text-lg [&_button[type=submit]]:font-semibold [&_button[type=submit]]:text-white",
  "[&_button[type=submit]:disabled]:opacity-60",
  // links inside the form (e.g. forgot password)
  "[&_a]:font-medium [&_a]:text-[#1F7BF2]",
].join(" ");

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(homeForRole(session.user.role));

  return (
    <AuthShell>
      <h1 className="text-[40px] font-bold leading-tight">Welcome back</h1>
      <p className="mt-3 text-xl leading-snug text-slate-500">
        Welcome back! Please enter your details.
      </p>

      <div className={`mt-10 space-y-6 ${formSkin}`}>
        <LoginForm />
      </div>

      <p className="mt-8 text-center text-[17px] text-slate-700">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-[#1F7BF2]">
          Sign up here
        </Link>
      </p>
    </AuthShell>
  );
}