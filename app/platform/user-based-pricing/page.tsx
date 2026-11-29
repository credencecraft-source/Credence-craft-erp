import { redirect } from "next/navigation";

export default function UserBasedPricingRedirect() {
  redirect("/platform/plan/workspace/user%20pricing");
}
