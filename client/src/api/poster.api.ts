export type SavePosterPayload = {
  title: string;
  content: unknown;
};

export async function savePosterApi(_payload: SavePosterPayload) {
  void _payload;
  throw new Error("savePosterApi has not been implemented");
}

export async function getPosterApi(_id: string) {
  void _id;
  throw new Error("getPosterApi has not been implemented");
}
