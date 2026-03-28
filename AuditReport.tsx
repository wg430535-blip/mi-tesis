// Visualizador de reportes de auditoría
import { 
  FileText, 
  Download, 
  Calendar, 
  Globe, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  AlertOctagon,
  Info,
  Copy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { AuditReport } from '@/types';
import { toast } from 'sonner';

interface AuditReportProps {
  report: AuditReport | null;
}

export function AuditReportViewer({ report }: AuditReportProps) {
  if (!report) {
    return (
      <Card className="border-slate-700 bg-slate-800/30">
        <CardContent className="p-8 text-center">
          <FileText className="h-12 w-12 mx-auto mb-3 text-slate-600" />
          <h3 className="text-lg font-semibold text-slate-400 mb-1">Sin reportes</h3>
          <p className="text-sm text-slate-500">
            Ejecuta una auditoría para generar un reporte
          </p>
        </CardContent>
      </Card>
    );
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertOctagon className="h-5 w-5 text-red-500" />;
      case 'high': return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      case 'medium': return <Info className="h-5 w-5 text-yellow-500" />;
      case 'low': return <Info className="h-5 w-5 text-blue-500" />;
      default: return <Info className="h-5 w-5 text-slate-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const handleExportJSON = () => {
    const data = JSON.stringify(report, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria-${report.id}.json`;
    a.click();
    toast.success('Reporte exportado como JSON');
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(report, null, 2));
    toast.success('Reporte copiado al portapapeles');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-slate-100 text-xl">
                <Shield className="h-6 w-6 text-blue-400" />
                Reporte de Auditoría
              </CardTitle>
              <CardDescription className="text-slate-400 mt-2">
                <div className="flex items-center gap-4 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Globe className="h-4 w-4" />
                    {report.targetUrl}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {report.startedAt.toLocaleString()}
                  </span>
                </div>
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleExportJSON}
                variant="outline"
                size="sm"
                className="border-slate-600 text-slate-300"
              >
                <Download className="h-4 w-4 mr-2" />
                JSON
              </Button>
              <Button
                onClick={handleCopyToClipboard}
                variant="outline"
                size="sm"
                className="border-slate-600 text-slate-300"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copiar
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-center">
              <p className="text-2xl font-bold text-red-400">{report.summary.critical}</p>
              <p className="text-xs text-slate-400">Críticas</p>
            </div>
            <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/30 text-center">
              <p className="text-2xl font-bold text-orange-400">{report.summary.high}</p>
              <p className="text-xs text-slate-400">Altas</p>
            </div>
            <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-center">
              <p className="text-2xl font-bold text-yellow-400">{report.summary.medium}</p>
              <p className="text-xs text-slate-400">Medias</p>
            </div>
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30 text-center">
              <p className="text-2xl font-bold text-blue-400">{report.summary.low}</p>
              <p className="text-xs text-slate-400">Bajas</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-500/10 border border-slate-500/30 text-center">
              <p className="text-2xl font-bold text-slate-400">{report.summary.total}</p>
              <p className="text-xs text-slate-400">Total</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details Tabs */}
      <Tabs defaultValue="vulnerabilities" className="w-full">
        <TabsList className="bg-slate-800 border border-slate-700 w-full">
          <TabsTrigger value="vulnerabilities" className="flex-1">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Vulnerabilidades ({report.vulnerabilities.length})
          </TabsTrigger>
          <TabsTrigger value="pci" className="flex-1">
            <Shield className="h-4 w-4 mr-2" />
            PCI DSS ({report.pciChecks.length})
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="flex-1">
            <CheckCircle className="h-4 w-4 mr-2" />
            Recomendaciones ({report.recommendations.length})
          </TabsTrigger>
        </TabsList>

        {/* Vulnerabilities */}
        <TabsContent value="vulnerabilities" className="space-y-4">
          {report.vulnerabilities.length === 0 ? (
            <Card className="border-slate-700 bg-slate-800/30">
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500" />
                <h3 className="text-lg font-semibold text-slate-300">¡Sin vulnerabilidades!</h3>
                <p className="text-sm text-slate-500">
                  No se encontraron vulnerabilidades en esta auditoría
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {report.vulnerabilities.map((vuln) => (
                <Card key={vuln.id} className={`border ${getSeverityColor(vuln.severity)}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {getSeverityIcon(vuln.severity)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-slate-100">{vuln.name}</h4>
                          <Badge variant="outline" className="text-xs uppercase">
                            {vuln.category}
                          </Badge>
                          <Badge className={`text-xs ${getSeverityColor(vuln.severity)}`}>
                            {vuln.severity.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-300 mt-2">{vuln.description}</p>
                        {vuln.cvssScore && (
                          <p className="text-xs text-slate-400 mt-1">
                            CVSS Score: <span className="font-mono">{vuln.cvssScore.toFixed(1)}</span>
                          </p>
                        )}
                        <div className="mt-3 p-3 bg-slate-900/50 rounded-lg">
                          <p className="text-xs text-slate-400">
                            <strong className="text-slate-300">Remediación:</strong>
                            <br />
                            {vuln.remediation}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* PCI DSS */}
        <TabsContent value="pci" className="space-y-4">
          {report.pciChecks.length === 0 ? (
            <Card className="border-slate-700 bg-slate-800/30">
              <CardContent className="p-8 text-center">
                <Info className="h-12 w-12 mx-auto mb-3 text-slate-600" />
                <h3 className="text-lg font-semibold text-slate-400">Sin datos PCI DSS</h3>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {report.pciChecks.map((check, index) => (
                <Card 
                  key={index} 
                  className={`border ${
                    check.compliant 
                      ? 'border-green-500/30 bg-green-500/5' 
                      : 'border-red-500/30 bg-red-500/5'
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {check.compliant ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-slate-100">{check.requirement}</h4>
                          <Badge 
                            variant="outline" 
                            className={check.compliant ? 'text-green-400' : 'text-red-400'}
                          >
                            {check.compliant ? 'CUMPLE' : 'NO CUMPLE'}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-300 mt-1">{check.description}</p>
                        <p className="text-xs text-slate-400 mt-2">
                          <strong>Evidencia:</strong> {check.evidence}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Recommendations */}
        <TabsContent value="recommendations" className="space-y-4">
          {report.recommendations.length === 0 ? (
            <Card className="border-slate-700 bg-slate-800/30">
              <CardContent className="p-8 text-center">
                <Info className="h-12 w-12 mx-auto mb-3 text-slate-600" />
                <h3 className="text-lg font-semibold text-slate-400">Sin recomendaciones</h3>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {report.recommendations.map((rec, index) => (
                <Card key={index} className="border-slate-700 bg-slate-800/50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 text-sm font-bold">
                        {index + 1}
                      </div>
                      <p className="text-slate-300">{rec}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
