/* Box geometry shared by the hero scene and the interactive view in section 04. */
window.GROOVE_GEOMETRY = {
  // Eight corners of candidate c's box centred at p (basis columns scaled by the half widths).
  corners(p, c) {
    const v = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1])
      v.push(p.map((q, r) => q + [x, y, z].reduce((s, sign, j) => s + sign * c.half_widths[j] * c.basis[r][j], 0)));
    return v;
  },
  edges: [[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]],
  faces: [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
};
