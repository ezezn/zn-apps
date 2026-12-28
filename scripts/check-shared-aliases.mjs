#!/usr/bin/env node

/**
 * Verifica que cada proyecto resuelva a fuente los paquetes compartidos que
 * alcanza, directa o transitivamente.
 *
 * CI ejecuta los tests antes de cualquier build: en un checkout limpio no hay
 * `shared/<lib>/dist`, y el `main` de cada paquete apunta justo ahí. Por eso:
 *   - todo `vitest.config.js` debe aliasar cada `@zn-apps/*` alcanzable a
 *     `../shared/<lib>/src/index.js`;
 *   - todo `vite.config.js` de una app debe hacer lo mismo (las apps empaquetan
 *     las librerías desde fuente; `build-changed.mjs` puede compilar una app sin
 *     compilar antes sus librerías).
 *
 * Las librerías no aliasan en su `vite.config.js`: declaran sus dependencias
 * como `external` y las publican como imports bare.
 */

import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))

function loadProjects() {
  const workspaceDirs = readJson(path.join(root, 'package.json')).workspaces || []

  return workspaceDirs.map((dir) => {
    const manifest = readJson(path.join(root, dir, 'package.json'))
    return {
      dir,
      name: manifest.name,
      // Las dependencias de desarrollo también se resuelven en los tests.
      deps: new Set([
        ...Object.keys(manifest.dependencies || {}),
        ...Object.keys(manifest.devDependencies || {}),
        ...Object.keys(manifest.peerDependencies || {})
      ])
    }
  })
}

/** Paquetes del workspace alcanzables desde `project`, con su ruta de origen. */
function reachablePackages(project, byName) {
  const found = new Map()
  const queue = [{ project, via: [] }]

  while (queue.length > 0) {
    const { project: current, via } = queue.shift()
    for (const dep of current.deps) {
      const target = byName.get(dep)
      if (!target || target.name === project.name || found.has(target.name)) continue
      const chain = [...via, target.name]
      found.set(target.name, chain)
      queue.push({ project: target, via: chain })
    }
  }

  return found
}

/**
 * Comprobación estática suficiente para los estilos de alias del repo:
 * la config menciona el especificador y una ruta `<lib>/src/index.js`.
 * Cubre alias en objeto, en array y en función (kitchensink usa función).
 */
function aliasesPackageToSource(configFile, project) {
  const source = readFileSync(path.join(root, configFile), 'utf8')
  const shortName = project.name.replace(/^@zn-apps\//, '')
  // Acepta alias como cadena ('@zn-apps/x') o como expresión regular
  // (/^@zn-apps\/x$/), necesaria para no capturar subrutas como /dist/...
  const regexForm = `/^@zn-apps\\/${shortName}$/`
  const mentionsSpecifier =
    source.includes(`'@zn-apps/${shortName}'`) ||
    source.includes(`"@zn-apps/${shortName}"`) ||
    source.includes(regexForm)
  const libDir = project.dir.split('/').pop()
  const sourcePath = new RegExp(`/${libDir}/src/index\\.js`)

  return mentionsSpecifier && sourcePath.test(source)
}

function main() {
  const projects = loadProjects()
  const byName = new Map(projects.map((project) => [project.name, project]))
  const errors = []

  for (const project of projects) {
    const reachable = reachablePackages(project, byName)
    if (reachable.size === 0) continue

    const configs = [{ file: `${project.dir}/vitest.config.js`, kind: 'tests' }]
    if (!project.dir.startsWith('shared/')) {
      configs.push({ file: `${project.dir}/vite.config.js`, kind: 'build' })
    }

    for (const { file, kind } of configs) {
      if (!existsSync(path.join(root, file))) {
        errors.push(`${file}: falta la config de ${kind}`)
        continue
      }

      for (const [name, chain] of reachable) {
        const target = byName.get(name)
        if (aliasesPackageToSource(file, target)) continue

        const via = chain.length > 1 ? ` (a través de ${chain.slice(0, -1).join(' → ')})` : ''
        errors.push(
          `${file}: falta el alias de ${name} → ${target.dir}/src/index.js${via}`
        )
      }
    }
  }

  if (errors.length > 0) {
    console.error('Aliases de paquetes compartidos incompletos:')
    for (const error of errors) console.error(`- ${error}`)
    console.error(
      '\nLos tests corren antes del build: sin alias a fuente, Vite intenta leer un dist/ que no existe.'
    )
    process.exit(1)
  }

  const projectCount = projects.length
  const appCount = projects.filter((project) => !project.dir.startsWith('shared/')).length
  console.log(
    `Aliases correctos: ${projectCount} proyectos (${appCount} apps) resuelven a fuente sus paquetes compartidos.`
  )
}

main()
