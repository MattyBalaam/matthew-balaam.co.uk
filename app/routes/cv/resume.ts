import jsonData from "~/json/cv.json";
import { zResume } from "~/schema";

export function getResume() {
  return zResume
    .required({
      basics: true,
      skills: true,
      work: true,
      education: true,
    })
    .parse(jsonData);
}

export type CvResume = ReturnType<typeof getResume>;

/** How many technologies the CV lists before "More…" */
export const TECHNOLOGY_COUNT = 11;
