import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Reanimated's CMake source paths exceed Windows MAX_PATH in this workspace.
  // Ask CMake to hash object paths instead of mirroring the full C:/Users/... tree.
if (process.platform === 'win32') {
  for (const packageName of ['react-native-reanimated', 'react-native-worklets']) {
    const cmakeFile = join('node_modules', packageName, 'android', 'CMakeLists.txt');
    try {
      const contents = await readFile(cmakeFile, 'utf8');
      const setting = 'set(CMAKE_OBJECT_PATH_MAX 240 CACHE STRING "Short object paths on Windows" FORCE)';
      const projectName = packageName === 'react-native-reanimated' ? 'Reanimated' : 'Worklets';
      const normalized = contents
        .replace(/set\(CMAKE_OBJECT_PATH_MAX [^\r\n]+\)\r?\n?/, '')
        .replace(new RegExp(`^project\\(${projectName}\\)\\r?\\ncmake_minimum_required\\(VERSION 3\\.16\\)`), `cmake_minimum_required(VERSION 3.16)\nproject(${projectName})`);
      const anchor = 'cmake_minimum_required(VERSION 3.16)';
      if (!normalized.includes(anchor)) throw new Error(`Unsupported ${packageName} CMakeLists.txt layout.`);
      const updated = normalized.replace(anchor, `${anchor}\n${setting}`);
      if (updated !== contents) await writeFile(cmakeFile, updated, 'utf8');
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') continue;
      throw error;
    }
  }

  // React Native codegen targets can also exceed MAX_PATH when nested under the app target.
  const appCmake = join('node_modules', 'react-native', 'ReactAndroid', 'cmake-utils', 'default-app-setup', 'CMakeLists.txt');
  try {
    const contents = await readFile(appCmake, 'utf8');
    const setting = 'set(CMAKE_OBJECT_PATH_MAX 240 CACHE STRING "Short object paths on Windows" FORCE)';
    if (!contents.includes(setting)) {
      const anchor = 'cmake_minimum_required(VERSION 3.13)';
      if (!contents.includes(anchor)) throw new Error('Unsupported React Native app CMakeLists.txt layout.');
      await writeFile(appCmake, contents.replace(anchor, `${anchor}\n${setting}`), 'utf8');
    }
  } catch (error) {
    if (!(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT')) throw error;
  }

  // React Native nests gesture-handler's codegen output under an unnecessarily
  // long build-directory name, pushing its object files past Windows MAX_PATH.
  const generator = join('node_modules', '@react-native', 'gradle-plugin', 'react-native-gradle-plugin', 'src', 'main', 'kotlin', 'com', 'facebook', 'react', 'tasks', 'GenerateAutolinkingNewArchitecturesFileTask.kt');
  try {
    const contents = await readFile(generator, 'utf8');
    const longName = 'add_subdirectory("$nativeFolderPath" ${libraryName}_autolinked_build)';
    const shortName = 'add_subdirectory("$nativeFolderPath" ${if (libraryName == "rngesturehandler_codegen") "rgh" else "${libraryName}_autolinked_build"})';
    if (contents.includes(longName)) await writeFile(generator, contents.replace(longName, shortName), 'utf8');
  } catch (error) {
    if (!(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT')) throw error;
  }
}
