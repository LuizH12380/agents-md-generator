import type { Detector } from "../types.js";
import { composerDetector } from "./composer.js";
import { conventionalCommitsDetector } from "./conventional-commits.js";
import { dockerDetector } from "./docker.js";
import { githubActionsDetector } from "./github-actions.js";
import { goDetector } from "./go.js";
import { gradleDetector } from "./gradle.js";
import { makeDetector } from "./make.js";
import { mavenDetector } from "./maven.js";
import { nodeDetector } from "./node.js";
import { openspecDetector } from "./openspec.js";
import { pythonDetector } from "./python.js";
import { rustDetector } from "./rust.js";
import { structureDetector } from "./structure.js";

/**
 * Ordem fixa = saída determinística. O Makefile vem primeiro porque, quando existe,
 * costuma ser a interface canônica do projeto.
 */
export const detectors: readonly Detector[] = [
  makeDetector,
  nodeDetector,
  pythonDetector,
  goDetector,
  rustDetector,
  mavenDetector,
  gradleDetector,
  composerDetector,
  dockerDetector,
  structureDetector,
  conventionalCommitsDetector,
  githubActionsDetector,
  openspecDetector,
];
