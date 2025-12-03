import { Doctor } from "./doctor";

export interface Specialty {
  id: number;
  code: string;
  engName: string;
  arbName: string;
  imageUrl: string;
  isVideoSession: boolean;
  branchIds: number[];
  doctors: Doctor[];
}

