const { isDeepStrictEqual } = require('node:util');
const { CodemodsInternals, setCompositionDefaultProps } = require('@remotion/codemods');

const masterId = 'V1-总';
const marker = '@linked-scene-props:';
const readDefaults = CodemodsInternals.computeCanUpdateDefaultPropsFromContent;
const hefeiTrim = {
  'S12-13': ['合肥南入点帧', '合肥南出点帧'],
  S14: ['合肥南出点帧'],
};

function getLink(source, id) {
  if (id === masterId || !source.includes(marker)) return null;
  const master = readDefaults(source, masterId);
  if (!master.canUpdate || !Object.hasOwn(master.currentDefaultProps, id)) return null;
  const local = readDefaults(source, id);
  if (!local.canUpdate) return null;
  return {
    master: master.currentDefaultProps,
    local: local.currentDefaultProps,
    trimKeys: hefeiTrim[id] ?? [],
  };
}

function readLinkedProps(source, id) {
  const link = getLink(source, id);
  if (!link) return readDefaults(source, id);

  const trim = Object.fromEntries(link.trimKeys.map((key) => [key, link.master[key]]));
  return {
    canUpdate: true,
    currentDefaultProps: { ...link.master[id], ...trim, ...link.local },
  };
}

function pickChanges(current, incoming, keys) {
  return Object.fromEntries(keys
    .filter((key) => Object.hasOwn(incoming, key) && !isDeepStrictEqual(current[key], incoming[key]))
    .map((key) => [key, incoming[key]]));
}

function saveLinkedProps({ project, compositionFile, compositionId, defaultProps, enumPaths = [] }) {
  const source = project.files[compositionFile];
  const link = getLink(source, compositionId);
  const save = (activeProject, id, props, paths) => setCompositionDefaultProps({
    project: activeProject,
    compositionFile,
    compositionId: id,
    defaultProps: props,
    enumPaths: paths,
  });

  if (!link) {
    const result = save(project, compositionId, defaultProps, enumPaths);
    return { result, rebuild: compositionId === masterId && source.includes(marker) };
  }

  const scene = link.master[compositionId];
  const sceneChanges = pickChanges(scene, defaultProps, Object.keys(scene));
  const trimChanges = pickChanges(link.master, defaultProps, link.trimKeys);
  const localChanges = pickChanges(link.local, defaultProps, Object.keys(link.local));
  const rebuild = Object.keys(sceneChanges).length > 0 || Object.keys(trimChanges).length > 0;

  const masterResult = rebuild ? save(project, masterId, {
    ...link.master,
    ...trimChanges,
    [compositionId]: { ...scene, ...sceneChanges },
  }, enumPaths.filter(([key]) => Object.hasOwn(scene, key)).map((path) => [compositionId, ...path])) : null;

  const masterSource = masterResult?.changes[0]?.nextContents ?? source;
  if (Object.keys(localChanges).length === 0) {
    return { result: masterResult ?? { changes: [], logLine: 1 }, rebuild };
  }

  const localResult = save({ ...project, files: { ...project.files, [compositionFile]: masterSource } },
    compositionId, { ...link.local, ...localChanges },
    enumPaths.filter(([key]) => Object.hasOwn(link.local, key)));
  return { result: localResult, rebuild };
}

module.exports = { readLinkedProps, saveLinkedProps };
