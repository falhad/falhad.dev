import { projects } from "@/lib/portfolio-data"
import { orderForShowcase } from "./logic"

/** The products in the order the Work section shows them: laptop products first, then phone products. */
export const showcaseProjects = orderForShowcase(projects)
