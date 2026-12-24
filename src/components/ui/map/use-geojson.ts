import { useEffect, useState } from "react";

/** Loads GeoJSON you also need in code. To only draw it, pass the URL along. */
export function useGeoJSON<
  Data extends GeoJSON.GeoJSON = GeoJSON.FeatureCollection,
>(url: string) {
  const [result, setResult] = useState<{ data?: Data; error?: Error }>({});
  useEffect(() => {
    const request = new AbortController();
    fetch(url, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`${response.status} for ${url}`);
        return response.json();
      })
      .then((data: Data) => setResult({ data }))
      .catch((error: Error) => {
        if (!request.signal.aborted) setResult({ error });
      });
    return () => request.abort();
  }, [url]);
  return result;
}
