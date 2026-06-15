import type { MetaFunction } from "@remix-run/node";
import { useParams } from "@remix-run/react";
import { BuilderLayout } from "~/components/builder/BuilderLayout";

export const meta: MetaFunction = () => [{ title: "Form Builder" }];

export default function BuilderPage() {
  const { formId } = useParams();
  if (!formId) return null;
  return <BuilderLayout formId={formId} />;
}
