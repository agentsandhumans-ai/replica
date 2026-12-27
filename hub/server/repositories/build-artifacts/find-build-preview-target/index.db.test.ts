import { randomUUID } from "node:crypto"
import { describe, expect, it } from "vitest"

import { prisma } from "../../../integrations/prisma"
import { findBuildPreviewTarget } from "."

describe("findBuildPreviewTarget()", () => {
  it("resolves gallery covers separately from Build screenshots and the live start page", async () => {
    const repository = await prisma.repository.create({
      data: { nameWithOwner: "octo/demo", defaultBranch: "main" },
    })
    const prototype = await prisma.prototype.create({
      data: {
        repositoryId: repository.id,
        branchName: "proto/demo",
        startPage: "/checkout",
      },
    })
    const build = await prisma.build.create({
      data: {
        prototypeId: prototype.id,
        number: 1,
        state: "successful",
        artifacts: {
          create: [
            { path: "dist/index.html", kind: "dist", storageKey: randomUUID(), byteLength: 10 },
            ...[
              "desktop.png",
              "desktop-dark.png",
              "templates/gallery-thumbnail/desktop.png",
              "templates/gallery-thumbnail/desktop-dark.png",
            ].map((path) => ({
              path: `screenshots/${path}`,
              kind: "screenshot" as const,
              byteLength: 20,
              storageKey: randomUUID(),
            })),
          ],
        },
      },
    })
    const input = { repositoryId: repository.id, prototypeId: prototype.id, buildNumber: 1 }

    for (const [target, artifactPath] of [
      ["preview", "dist/index.html"],
      ["desktop", "screenshots/desktop.png"],
      ["desktop-dark", "screenshots/desktop-dark.png"],
      ["gallery-desktop", "screenshots/templates/gallery-thumbnail/desktop.png"],
      ["gallery-desktop-dark", "screenshots/templates/gallery-thumbnail/desktop-dark.png"],
    ] as const) {
      await expect(findBuildPreviewTarget(prisma, { ...input, target })).resolves.toMatchObject({
        buildId: build.id,
        startPage: "/checkout",
        artifactPath,
      })
    }

    await expect(
      findBuildPreviewTarget(prisma, {
        ...input,
        repositoryId: randomUUID(),
        target: "gallery-desktop",
      }),
    ).resolves.toBeNull()
    await prisma.buildArtifact.delete({
      where: {
        buildId_path: {
          buildId: build.id,
          path: "screenshots/templates/gallery-thumbnail/desktop-dark.png",
        },
      },
    })
    await expect(
      findBuildPreviewTarget(prisma, { ...input, target: "gallery-desktop-dark" }),
    ).resolves.toBeNull()
  })
})
