export const buildSimulationFrames = (toolpath = []) => {
  const total = toolpath.length || 1;

  return toolpath.map((point, index) => ({
    head: { x: point.x, y: point.y },
    progress: Math.round(((index + 1) / total) * 100)
  }));
};

export const estimateCutTime = (toolpath = [], speed = 1000) => {
  if (toolpath.length < 2) {
    return 0;
  }

  let distance = 0;
  for (let i = 1; i < toolpath.length; i += 1) {
    const dx = toolpath[i].x - toolpath[i - 1].x;
    const dy = toolpath[i].y - toolpath[i - 1].y;
    distance += Math.sqrt(dx * dx + dy * dy);
  }

  return Number((distance / speed).toFixed(2));
};
