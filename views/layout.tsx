import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "ProofStack",
  description: "A private project dashboard for students who build on GitHub.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><main className="shell">{children}</main></body>
    </html>
  );
}
