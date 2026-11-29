import React, { useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import { Download, FileText, Share2 } from 'lucide-react';
import type { CertificateRecord } from '../types/sifl';

export const CertificateCanvas: React.FC<{ certificate: CertificateRecord }> = ({ certificate }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mockNum = certificate.mockNumber || 1;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1200;
    const h = 840;
    canvas.width = w;
    canvas.height = h;

    const drawCertificate = (logoImg?: HTMLImageElement) => {
      // Background obsidian dark gradient
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.35, 80, w * 0.5, h * 0.5, 760);
      bgGrad.addColorStop(0, '#241B0B');
      bgGrad.addColorStop(0.55, '#13151B');
      bgGrad.addColorStop(1, '#0B0C10');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle SENATORS INTEGRATED FIRM LIMITED watermark across certificate canvas
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.32);
      ctx.font = '700 44px Outfit, sans-serif';
      ctx.fillStyle = 'rgba(245, 158, 11, 0.055)';
      ctx.textAlign = 'center';
      for (let y = -320; y <= 320; y += 160) {
        ctx.fillText('SENATORS INTEGRATED FIRM LIMITED', 0, y);
      }
      ctx.restore();

      // Outer & Inner Gold Borders
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      ctx.strokeRect(36, 36, w - 72, h - 72);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(52, 52, w - 104, h - 104);

      if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
        const logoH = 54;
        const logoW = (logoImg.naturalWidth / logoImg.naturalHeight) * logoH;
        ctx.drawImage(logoImg, w / 2 - logoW / 2, 68, logoW, logoH);
      }

      // Header Title
      ctx.textAlign = 'center';
      ctx.fillStyle = '#F59E0B';
      ctx.font = '700 18px Outfit, sans-serif';
      ctx.fillText('SENATORS INTEGRATED FIRM LIMITED (SIFL)', w / 2, 146);

      ctx.fillStyle = '#9CA3AF';
      ctx.font = 'italic 16px DM Sans, sans-serif';
      ctx.fillText('...Assured Success', w / 2, 170);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 46px Outfit, sans-serif';
      ctx.fillText(`CERTIFICATE OF MOCK MERIT — MOCK ${mockNum}`, w / 2, 232);

      // BEST Student Honour Badge if marked BEST
      if (certificate.isBestStudent) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2;
        ctx.fillRect(w / 2 - 165, 248, 330, 34);
        ctx.strokeRect(w / 2 - 165, 248, 330, 34);
        ctx.fillStyle = '#FBBF24';
        ctx.font = '700 15px Outfit, sans-serif';
        ctx.fillText('★  BEST STUDENT HONOUR RECIPIENT  ★', w / 2, 270);
      }

      ctx.fillStyle = '#D1D5DB';
      ctx.font = '400 20px DM Sans, sans-serif';
      ctx.fillText('This official academic credential is proudly awarded to', w / 2, 312);

      // Student Name
      ctx.fillStyle = '#FBBF24';
      ctx.font = '700 46px Outfit, sans-serif';
      ctx.fillText(certificate.studentName, w / 2, 376);

      // Gold underline
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 260, 396);
      ctx.lineTo(w / 2 + 260, 396);
      ctx.stroke();

      // Achievement statement with Mock Number
      ctx.fillStyle = '#E5E7EB';
      ctx.font = '400 21px DM Sans, sans-serif';
      ctx.fillText(
        `for completing SIFL JAMB CBT Mock Examination #${mockNum} in the ${certificate.department} Department`,
        w / 2,
        444
      );

      // Score Box
      ctx.fillStyle = 'rgba(245, 158, 11, 0.1)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(w / 2 - 210, 482, 420, 102);
      ctx.strokeRect(w / 2 - 210, 482, 420, 102);

      ctx.fillStyle = '#9CA3AF';
      ctx.font = '600 14px DM Sans, sans-serif';
      ctx.fillText(`MOCK #${mockNum} AGGREGATE CBT SCORE`, w / 2, 514);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 36px JetBrains Mono, monospace';
      ctx.fillText(`${certificate.score} / ${certificate.maxScore}`, w / 2, 558);

      // Bottom Metadata & Neutral Signature
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 15px JetBrains Mono, monospace';
      ctx.fillText(`CERT ID: ${certificate.certificateId}`, 110, 672);
      ctx.fillText(`EXAM TRACK: MOCK ${mockNum} OF 25`, 110, 698);
      ctx.fillText(`ISSUED: ${certificate.issuedDate}`, 110, 724);

      // Signature block right (neutral administration wording)
      ctx.textAlign = 'center';
      ctx.fillStyle = '#F59E0B';
      ctx.font = 'italic 700 26px Georgia, serif';
      ctx.fillText('Babajide Kingsley Emkay', w - 280, 668);

      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.moveTo(w - 430, 682);
      ctx.lineTo(w - 130, 682);
      ctx.stroke();

      ctx.fillStyle = '#E5E7EB';
      ctx.font = '600 15px DM Sans, sans-serif';
      ctx.fillText('Babajide Kingsley (Emkay)', w - 280, 706);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '400 13px DM Sans, sans-serif';
      ctx.fillText('SIFL Administration · Senators Integrated Firm Limited', w - 280, 728);
    };

    drawCertificate();
    const logoImg = new Image();
    logoImg.src = '/sifl-mark.png';
    logoImg.onload = () => drawCertificate(logoImg);
  }, [certificate, mockNum]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${certificate.certificateId}-Mock${mockNum}.png`;
    a.click();
  };

  const downloadPdf = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [1200, 840] });
    pdf.addImage(imgData, 'PNG', 0, 0, 1200, 840);
    pdf.save(`${certificate.certificateId}-Mock${mockNum}.pdf`);
  };

  const shareText = `I just completed Mock #${mockNum} and scored ${certificate.score}/${certificate.maxScore} in ${certificate.department} on Senators Integrated Firm Limited (SIFL)!${certificate.isBestStudent ? ' ★ Awarded BEST STUDENT Honour!' : ''} Certificate ID: ${certificate.certificateId} — Calls: 07012385438 · WhatsApp: 08169194039`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B0C10]">
        <canvas ref={canvasRef} className="w-full h-auto block" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={downloadPng}
          className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={downloadPdf}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer"
        >
          <FileText className="h-4 w-4 text-[#F59E0B]" />
          Download PDF
        </button>
        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
        >
          <Share2 className="h-4 w-4" />
          Share to WhatsApp Status
        </a>
      </div>
    </div>
  );
};
