import Link from "next/link";
import { fetchCertificates } from "@/lib/actions/student-action";
import { API_BASE_URL } from "@/lib/api/axios-instance";

function absoluteApiUrl(url: string) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE_URL}${url}`;
}

export default async function CertificatesPage() {
  const certificates = await fetchCertificates();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Certificates</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">Earned certificates</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            View, download, print, and share certificates generated after course completion.
          </p>
        </div>
        <Link
          href="/my-learning"
          className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          My Learning
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {certificates.length ? (
          certificates.map((certificate) => {
            const previewUrl = absoluteApiUrl(certificate.previewUrl);
            const downloadUrl = absoluteApiUrl(certificate.downloadUrl);

            return (
              <article key={certificate.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">
                      {certificate.certificateNumber}
                    </p>
                    <h2 className="mt-3 text-xl font-black text-slate-950">{certificate.courseTitle}</h2>
                    <p className="mt-3 text-sm text-slate-600">
                      Issued {new Date(certificate.issuedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-emerald-700">
                    Earned
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800"
                  >
                    View
                  </a>
                  <a
                    href={downloadUrl}
                    className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                  >
                    Download PDF
                  </a>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                  >
                    Print
                  </a>
                  <a
                    href={`mailto:?subject=SkillBoost certificate&body=${encodeURIComponent(previewUrl)}`}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                  >
                    Share
                  </a>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No certificates yet</p>
            <p className="mt-4 text-slate-600">
              Complete every lesson in an enrolled course to generate your certificate automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
