import type { Module } from "./types";
import { thermo } from "./thermo";

export const modules: Module[] = [thermo];

export const getModule = (id: string) => modules.find((m) => m.id === id);

export const getChapter = (moduleId: string, chapterId: string) =>
  getModule(moduleId)?.chapters.find((c) => c.id === chapterId);
