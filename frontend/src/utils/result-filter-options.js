export function getGroupOptions(pairs) {
  return [...new Set(pairs.map((pair) => pair.groupName).filter(Boolean))].sort();
}

export function getMatchdayOptions(pairs, group = "") {
  return [...new Set(pairs
    .filter((pair) => !group || pair.groupName === group)
    .map((pair) => pair.matchday)
    .filter((matchday) => matchday !== null))].sort((a, b) => a - b);
}

export function isValidScope(pairs, scope) {
  return (!scope.group || getGroupOptions(pairs).includes(scope.group))
    && (scope.matchday === undefined || getMatchdayOptions(pairs, scope.group).includes(scope.matchday));
}

export function reconcileScope(pairs, current) {
  const scope = { ...current };
  const reset = [];
  if (scope.group && !getGroupOptions(pairs).includes(scope.group)) {
    delete scope.group;
    reset.push("group");
  }
  if (scope.matchday !== undefined && !getMatchdayOptions(pairs, scope.group).includes(scope.matchday)) {
    delete scope.matchday;
    reset.push("matchday");
  }
  return { scope, reset };
}
