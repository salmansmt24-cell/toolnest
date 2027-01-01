import type { Metadata } from "next";
import FileVirusScanner from "@/components/FileVirusScanner";
export const metadata: Metadata = { title: "File Virus Scanner", description: "Scan files and archives for known malware with ClamAV.", robots: { index: false, follow: true } };
export default function Page(){ return <FileVirusScanner />; }
