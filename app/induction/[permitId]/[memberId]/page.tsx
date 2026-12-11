import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { SafetyInductionPortal } from "@/components/induction/SafetyInductionPortal";

interface InductionPageProps {
  params: Promise<{
    permitId: string;
    memberId: string;
  }>;
}

export default async function InductionPage({ params }: InductionPageProps) {
  const { permitId, memberId } = await params;

  // Public access: fetch member, permit, quizResult, and certificate
  const member = await prisma.memberPermit.findFirst({
    where: {
      id: memberId,
      permitId: permitId,
    },
    include: {
      permit: {
        include: {
          vendor: { select: { id: true, name: true } },
        },
      },
      quizResult: true,
      certificate: true,
    },
  });

  if (!member || !member.permit) {
    notFound();
  }

  if (member.permit.status !== "OPEN") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl p-6 shadow-sm text-center space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            Status Permit: {member.permit.status}
          </div>
          <h1 className="text-lg font-bold text-gray-900">
            Safety Induction Belum Tersedia
          </h1>
          <p className="text-sm text-gray-600">
            Portal Safety Induction &amp; Kuis K3 untuk permit{" "}
            <span className="font-mono font-semibold">{member.permit.nomor}</span>{" "}
            hanya dapat diakses setelah izin kerja disetujui penuh oleh SHE (status{" "}
            <strong>OPEN</strong>).
          </p>
        </div>
      </div>
    );
  }

  // Fetch active quizzes WITHOUT leaking `isCorrect` to the frontend client
  const quizzes = await prisma.quiz.findMany({
    where: { isActive: true },
    select: {
      id: true,
      question: true,
      imageUrl: true,
      choices: {
        select: {
          id: true,
          text: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <SafetyInductionPortal
      member={{
        id: member.id,
        name: member.name,
        idCardNumber: member.idCardNumber,
        position: member.position,
        phone: member.phone,
        permitId: member.permitId,
      }}
      permit={{
        id: member.permit.id,
        nomor: member.permit.nomor,
        workName: member.permit.workName,
        location: member.permit.location,
        vendorName: member.permit.vendor.name,
      }}
      quizzes={quizzes}
      initialQuizResult={
        member.quizResult
          ? {
              score: member.quizResult.score,
              isPassed: member.quizResult.isPassed,
              isCompleted: member.quizResult.isCompleted,
              completedAt: member.quizResult.completedAt?.toISOString() || null,
            }
          : null
      }
      initialCertificate={
        member.certificate
          ? {
              id: member.certificate.id,
              nomor: member.certificate.nomor,
              isValid: member.certificate.isValid,
              expiredAt: member.certificate.expiredAt.toISOString(),
              createdAt: member.certificate.createdAt.toISOString(),
            }
          : null
      }
    />
  );
}
