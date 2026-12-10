import { redirect } from "next/navigation";
import { BOOK_HREF } from "@/content/site";

export default function TrainingSlugRedirectPage() {
  redirect(BOOK_HREF);
}
