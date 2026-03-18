import type { Group, SubGroup } from '../types';

export function collectAllStockIds(group: Group): string[] {
  const ids = [...group.stockIds];
  const collectFromSubs = (subs: SubGroup[]) => {
    for (const sub of subs) {
      ids.push(...sub.stockIds);
      collectFromSubs(sub.subGroups);
    }
  };
  collectFromSubs(group.subGroups);
  return ids;
}

export function countStocksInGroup(group: Group): number {
  return collectAllStockIds(group).length;
}

export function findSubGroupByPath(subGroups: SubGroup[], path: string[]): SubGroup | null {
  if (path.length === 0) return null;
  const [first, ...rest] = path;
  const found = subGroups.find(sg => sg.id === first);
  if (!found) return null;
  if (rest.length === 0) return found;
  return findSubGroupByPath(found.subGroups, rest);
}

export function removeStockFromSubGroups(subGroups: SubGroup[], stockId: string): SubGroup[] {
  return subGroups.map(sg => ({
    ...sg,
    stockIds: sg.stockIds.filter(id => id !== stockId),
    subGroups: removeStockFromSubGroups(sg.subGroups, stockId),
  }));
}

export function removeSubGroupFromTree(
  subGroups: SubGroup[],
  subGroupId: string
): { result: SubGroup[]; removed: SubGroup | null } {
  for (let i = 0; i < subGroups.length; i++) {
    if (subGroups[i].id === subGroupId) {
      const removed = subGroups[i];
      return { result: [...subGroups.slice(0, i), ...subGroups.slice(i + 1)], removed };
    }
    const nested = removeSubGroupFromTree(subGroups[i].subGroups, subGroupId);
    if (nested.removed) {
      const updated = [...subGroups];
      updated[i] = { ...updated[i], subGroups: nested.result };
      return { result: updated, removed: nested.removed };
    }
  }
  return { result: subGroups, removed: null };
}

export function addSubGroupToPath(subGroups: SubGroup[], path: string[], newSubGroup: SubGroup): SubGroup[] {
  if (path.length === 0) return [...subGroups, newSubGroup];
  const [first, ...rest] = path;
  return subGroups.map(sg => {
    if (sg.id !== first) return sg;
    if (rest.length === 0) {
      return { ...sg, subGroups: [...sg.subGroups, newSubGroup] };
    }
    return { ...sg, subGroups: addSubGroupToPath(sg.subGroups, rest, newSubGroup) };
  });
}

export function addStockToSubGroupPath(subGroups: SubGroup[], path: string[], stockId: string): SubGroup[] {
  const [first, ...rest] = path;
  return subGroups.map(sg => {
    if (sg.id !== first) return sg;
    if (rest.length === 0) {
      return { ...sg, stockIds: [...sg.stockIds, stockId] };
    }
    return { ...sg, subGroups: addStockToSubGroupPath(sg.subGroups, rest, stockId) };
  });
}

export function renameSubGroupInTree(subGroups: SubGroup[], subGroupId: string, newName: string): SubGroup[] {
  return subGroups.map(sg => {
    if (sg.id === subGroupId) return { ...sg, name: newName };
    return { ...sg, subGroups: renameSubGroupInTree(sg.subGroups, subGroupId, newName) };
  });
}
