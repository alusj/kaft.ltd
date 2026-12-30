import { ALL_PHOTOS, slideImage } from "@/content/slides";
export default function SlidesCheck() {
  return (
    <div className="grid grid-cols-5 gap-2 bg-white p-4 pt-24">
      {Object.entries(ALL_PHOTOS).map(([k, v]) => (
        <figure key={k} className="text-xs">
          <img src={slideImage(v.photo, 400, 260)} alt={k} className="h-[130px] w-full bg-red-200 object-cover" />
          <figcaption>{k}</figcaption>
        </figure>
      ))}
    </div>
  );
}
