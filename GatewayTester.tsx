// Verificador de pasarelas de pago con pruebas de seguridad
import { useState } from 'react';
import { 
  Globe, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Clock,
  Server,
  FormInput,
  Activity,
  Shield,
  Trash2,
  CreditCard,
  Zap,
  Lock,
  Check,
  RefreshCw,
  Info,
  ArrowRight,
  Send,
  FileText,
  Download,
  Bug,
  ShieldAlert,
  ShieldCheck,
  AlertOctagon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSecurityAuditor } from '@/hooks/useSecurityAuditor';
import { useCardsContext } from '@/context/CardsContext';
import { toast } from 'sonner';

export function GatewayTester() {
  const [gatewayUrl, setGatewayUrl] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [activeTab, setActiveTab] = useState('connection');
  
  const { 
    cards, 
    selectedCards, 
    toggleCardSelection, 
    selectAllCards, 
    deselectAllCards 
  } = useCardsContext();
  
  const { 
    testResponses, 
    isAuditing,
    currentTest,
    connectionStatus, 
    detectedForm,
    currentAudit,
    progress,
    testConnection, 
    detectForm, 
    testMultipleCards,
    startAudit,
    clearResponses,
    exportReport,
  } = useSecurityAuditor();

  const handleTestConnection = async () => {
    if (!gatewayUrl.trim()) {
      toast.error('Ingresa la URL de la pasarela de pago');
      return;
    }
    
    let urlToTest = gatewayUrl.trim();
    if (!urlToTest.startsWith('http://') && !urlToTest.startsWith('https://')) {
      urlToTest = 'https://' + urlToTest;
      setGatewayUrl(urlToTest);
    }
    
    const success = await testConnection(urlToTest);
    if (success) {
      toast.success('Conexión exitosa con la pasarela');
    } else {
      toast.error('Error de conexión con la pasarela');
    }
  };

  const handleDetectForm = async () => {
    if (!gatewayUrl.trim()) {
      toast.error('Ingresa la URL de la pasarela de pago');
      return;
    }
    
    let urlToTest = gatewayUrl.trim();
    if (!urlToTest.startsWith('http://') && !urlToTest.startsWith('https://')) {
      urlToTest = 'https://' + urlToTest;
    }
    
    setIsDetecting(true);
    try {
      const form = await detectForm(urlToTest);
      if (form?.detected) {
        toast.success('Formulario de pago detectado');
      } else {
        toast.warning('No se detectó formulario de pago');
      }
    } finally {
      setIsDetecting(false);
    }
  };

  const handleStartAudit = async () => {
    if (!gatewayUrl.trim()) {
      toast.error('Ingresa la URL de la pasarela de pago');
      return;
    }
    
    let urlToTest = gatewayUrl.trim();
    if (!urlToTest.startsWith('http://') && !urlToTest.startsWith('https://')) {
      urlToTest = 'https://' + urlToTest;
      setGatewayUrl(urlToTest);
    }
    
    toast.info('Iniciando auditoría de seguridad completa...');
    await startAudit(urlToTest);
    toast.success('Auditoría completada');
  };

  const handleProcessCards = async () => {
    const urlToTest = gatewayUrl;
    
    if (!urlToTest.trim()) {
      toast.error('Primero debes configurar la URL de la pasarela de pago');
      return;
    }
    
    if (cards.length === 0) {
      toast.error('No hay tarjetas para probar. Ve a "Generador de Tarjetas"');
      return;
    }
    
    const cardsToTest = selectedCards.size > 0 
      ? cards.filter(c => selectedCards.has(c.id))
      : cards;
    
    if (cardsToTest.length === 0) {
      toast.error('Selecciona al menos una tarjeta para probar');
      return;
    }
    
    toast.info(`Iniciando pruebas con ${cardsToTest.length} tarjetas...`);
    
    await testMultipleCards(
      cardsToTest,
      urlToTest,
      () => {
        // Progress handled by hook
      }
    );
    
    toast.success(`¡${cardsToTest.length} pruebas completadas!`);
  };

  const handleExportReport = (format: 'json' | 'html') => {
    const report = exportReport(format);
    if (!report) {
      toast.error('No hay reporte para exportar');
      return;
    }
    
    const blob = new Blob([report], { type: format === 'json' ? 'application/json' : 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria-seguridad-${Date.now()}.${format}`;
    a.click();
    toast.success(`Reporte exportado en formato ${format.toUpperCase()}`);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'declined': return <XCircle className="h-5 w-5 text-yellow-500" />;
      case 'error': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-slate-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'declined': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'error': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertOctagon className="h-5 w-5 text-red-500" />;
      case 'high': return <ShieldAlert className="h-5 w-5 text-orange-500" />;
      case 'medium': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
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

  const getGatewayIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('stripe')) return '💳';
    if (lower.includes('paypal')) return '💰';
    if (lower.includes('mercadopago')) return '🛒';
    if (lower.includes('conekta')) return '🌮';
    if (lower.includes('openpay')) return '💳';
    if (lower.includes('culqi')) return '🇵🇪';
    if (lower.includes('wompi')) return '🇨🇴';
    if (lower.includes('epayco')) return '🇨🇴';
    if (lower.includes('pagseguro')) return '🇧🇷';
    if (lower.includes('payu')) return '🌎';
    return '🔒';
  };

  const cardsToProcess = selectedCards.size > 0 
    ? cards.filter(c => selectedCards.has(c.id))
    : cards;

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-slate-800 border border-slate-700">
          <TabsTrigger value="connection" className="data-[state=active]:bg-blue-600">
            <Globe className="h-4 w-4 mr-2" />
            Conexión
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-red-600">
            <ShieldAlert className="h-4 w-4 mr-2" />
            Seguridad
          </TabsTrigger>
          <TabsTrigger value="testing" className="data-[state=active]:bg-green-600">
            <Bug className="h-4 w-4 mr-2" />
            Pruebas
          </TabsTrigger>
          <TabsTrigger value="results" className="data-[state=active]:bg-purple-600">
            <FileText className="h-4 w-4 mr-2" />
            Resultados
          </TabsTrigger>
        </TabsList>

        {/* Connection Tab */}
        <TabsContent value="connection" className="space-y-6">
          <Card className="border-slate-700 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-100">
                <Globe className="h-5 w-5 text-blue-400" />
                Configuración de Pasarela
              </CardTitle>
              <CardDescription className="text-slate-400">
                Configura la URL de la pasarela de pago a auditar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300 flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  URL de la Pasarela de Pago
                </Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="https://ejemplo.com/checkout"
                    value={gatewayUrl}
                    onChange={(e) => setGatewayUrl(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleTestConnection()}
                    className="flex-1 bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-500"
                  />
                  <Button
                    onClick={handleTestConnection}
                    disabled={connectionStatus.status === 'testing'}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {connectionStatus.status === 'testing' ? (
                      <Activity className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Server className="h-4 w-4 mr-2" />
                    )}
                    Probar
                  </Button>
                  <Button
                    onClick={handleDetectForm}
                    disabled={isDetecting}
                    variant="outline"
                    className="border-slate-600 text-slate-300 hover:bg-slate-700"
                  >
                    <FormInput className="h-4 w-4 mr-2" />
                    Detectar
                  </Button>
                </div>
              </div>

              {/* Gateway Detection Result */}
              {connectionStatus.gatewayInfo && (
                <div className={`p-4 rounded-lg border ${
                  connectionStatus.gatewayInfo.detected 
                    ? 'border-green-500/30 bg-green-500/10' 
                    : 'border-yellow-500/30 bg-yellow-500/10'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center text-2xl">
                      {getGatewayIcon(connectionStatus.gatewayInfo.name)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-100">
                          {connectionStatus.gatewayInfo.name}
                        </h3>
                        {connectionStatus.gatewayInfo.detected ? (
                          <Badge className="bg-green-600/20 text-green-400">
                            <Check className="h-3 w-3 mr-1" />
                            Detectada
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-yellow-500/50 text-yellow-400">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            No detectada
                          </Badge>
                        )}
                      </div>
                      {connectionStatus.gatewayInfo.features.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {connectionStatus.gatewayInfo.features.map((feature, i) => (
                            <span key={i} className="text-xs text-slate-400 bg-slate-700/50 px-2 py-0.5 rounded">
                              {feature}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {connectionStatus.responseTime && (
                      <Badge variant="outline" className="text-xs">
                        <Clock className="h-3 w-3 mr-1" />
                        {connectionStatus.responseTime}ms
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Detected Form Fields */}
              {detectedForm?.detected && (
                <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/10">
                  <div className="flex items-center gap-2 text-green-400 mb-3">
                    <FormInput className="h-4 w-4" />
                    <span className="text-sm font-medium">Formulario de pago detectado</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {detectedForm.cardNumberField && (
                      <div className="flex items-center gap-2 bg-slate-700/50 p-2 rounded">
                        <CreditCard className="h-3 w-3 text-slate-400" />
                        <span className="text-slate-300">Tarjeta:</span>
                        <code className="text-green-400">{detectedForm.cardNumberField}</code>
                      </div>
                    )}
                    {detectedForm.expiryField && (
                      <div className="flex items-center gap-2 bg-slate-700/50 p-2 rounded">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span className="text-slate-300">Expiración:</span>
                        <code className="text-green-400">{detectedForm.expiryField}</code>
                      </div>
                    )}
                    {detectedForm.cvvField && (
                      <div className="flex items-center gap-2 bg-slate-700/50 p-2 rounded">
                        <Lock className="h-3 w-3 text-slate-400" />
                        <span className="text-slate-300">CVV:</span>
                        <code className="text-green-400">{detectedForm.cvvField}</code>
                      </div>
                    )}
                    {detectedForm.nameField && (
                      <div className="flex items-center gap-2 bg-slate-700/50 p-2 rounded">
                        <Shield className="h-3 w-3 text-slate-400" />
                        <span className="text-slate-300">Nombre:</span>
                        <code className="text-green-400">{detectedForm.nameField}</code>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card className="border-slate-700 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-100">
                <ShieldAlert className="h-5 w-5 text-red-400" />
                Auditoría de Seguridad
              </CardTitle>
              <CardDescription className="text-slate-400">
                Ejecuta pruebas completas de seguridad en la pasarela de pago
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button
                  onClick={handleStartAudit}
                  disabled={isAuditing || !gatewayUrl}
                  className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
                >
                  {isAuditing ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 mr-2" />
                  )}
                  {isAuditing ? 'Auditando...' : 'Iniciar Auditoría Completa'}
                </Button>
                
                {currentAudit && (
                  <>
                    <Button
                      onClick={() => handleExportReport('json')}
                      variant="outline"
                      className="border-slate-600 text-slate-300"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      JSON
                    </Button>
                    <Button
                      onClick={() => handleExportReport('html')}
                      variant="outline"
                      className="border-slate-600 text-slate-300"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      HTML
                    </Button>
                  </>
                )}
              </div>

              {isAuditing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-300">{currentTest || 'Iniciando...'}</span>
                    <span className="text-slate-400">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}

              {/* Security Features */}
              {connectionStatus.gatewayInfo?.securityFeatures && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-300">Características de Seguridad Detectadas</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {connectionStatus.gatewayInfo.securityFeatures.map((feature, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-lg border ${
                          feature.enabled
                            ? 'border-green-500/30 bg-green-500/10'
                            : 'border-red-500/30 bg-red-500/10'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {feature.enabled ? (
                            <ShieldCheck className="h-4 w-4 text-green-400" />
                          ) : (
                            <ShieldAlert className="h-4 w-4 text-red-400" />
                          )}
                          <span className="text-sm text-slate-100">{feature.name}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{feature.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vulnerabilities */}
              {currentAudit && currentAudit.vulnerabilities.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-300">
                    Vulnerabilidades Encontradas ({currentAudit.vulnerabilities.length})
                  </h4>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {currentAudit.vulnerabilities.map((vuln) => (
                      <div
                        key={vuln.id}
                        className={`p-3 rounded-lg border ${getSeverityColor(vuln.severity)}`}
                      >
                        <div className="flex items-start gap-3">
                          {getSeverityIcon(vuln.severity)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{vuln.name}</span>
                              <Badge variant="outline" className="text-xs uppercase">
                                {vuln.category}
                              </Badge>
                            </div>
                            <p className="text-sm mt-1 opacity-90">{vuln.description}</p>
                            <p className="text-xs mt-2 opacity-75">
                              <strong>Remediación:</strong> {vuln.remediation}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Testing Tab */}
        <TabsContent value="testing" className="space-y-6">
          {cards.length > 0 && (
            <Card className="border-slate-700 bg-slate-800/50">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-400" />
                    Procesar Tarjetas
                  </span>
                  {connectionStatus.gatewayInfo?.name && (
                    <Badge className="bg-blue-600/20 text-blue-400">
                      {getGatewayIcon(connectionStatus.gatewayInfo.name)} {connectionStatus.gatewayInfo.name}
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-slate-400">
                  {selectedCards.size > 0 
                    ? `${selectedCards.size} tarjetas seleccionadas`
                    : `${cards.length} tarjetas disponibles`
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-slate-100">{cards.length}</p>
                        <p className="text-xs text-slate-400">Total</p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-slate-500" />
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-400">{selectedCards.size}</p>
                        <p className="text-xs text-slate-400">Seleccionadas</p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-slate-500" />
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-400">{cardsToProcess.length}</p>
                        <p className="text-xs text-slate-400">A Procesar</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={selectAllCards}
                        variant="outline"
                        size="sm"
                        className="border-slate-600 text-slate-300"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Todas
                      </Button>
                      <Button
                        onClick={deselectAllCards}
                        variant="outline"
                        size="sm"
                        className="border-slate-600 text-slate-300"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Ninguna
                      </Button>
                    </div>
                  </div>

                  <Button
                    onClick={handleProcessCards}
                    disabled={isAuditing || cardsToProcess.length === 0}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-6"
                    size="lg"
                  >
                    <Send className="h-5 w-5 mr-3" />
                    Procesar {cardsToProcess.length} Tarjetas
                  </Button>

                  {/* Cards Grid */}
                  <div>
                    <h4 className="text-sm font-medium text-slate-300 mb-3">
                      Tarjetas Disponibles (clic para seleccionar)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto">
                      {cards.map((card) => (
                        <div
                          key={card.id}
                          onClick={() => toggleCardSelection(card.id)}
                          className={`p-3 rounded-lg border cursor-pointer transition-all ${
                            selectedCards.has(card.id)
                              ? 'border-green-500 bg-green-500/10'
                              : 'border-slate-600 bg-slate-700/50 hover:border-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-mono text-sm text-slate-100">{card.formattedNumber}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs capitalize border-slate-600">
                                  {card.brand}
                                </Badge>
                                <span className="text-xs text-slate-400">
                                  {card.expiryMonth}/{card.expiryYear}
                                </span>
                              </div>
                            </div>
                            <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                              selectedCards.has(card.id)
                                ? 'bg-green-500 border-green-500'
                                : 'border-slate-500'
                            }`}>
                              {selectedCards.has(card.id) && (
                                <Check className="h-3 w-3 text-white" />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {cards.length === 0 && (
            <Card className="border-slate-700 bg-slate-800/30">
              <CardContent className="p-8 text-center">
                <CreditCard className="h-12 w-12 mx-auto mb-3 text-slate-600" />
                <h3 className="text-lg font-semibold text-slate-400 mb-1">No hay tarjetas</h3>
                <p className="text-sm text-slate-500 mb-4">
                  Ve a "Generador de Tarjetas" para crear tarjetas de prueba
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Results Tab */}
        <TabsContent value="results" className="space-y-6">
          {testResponses.length > 0 && (
            <Card className="border-slate-700 bg-slate-800/50">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-purple-400" />
                    Resultados de Pruebas
                  </span>
                  <div className="flex gap-2">
                    <Badge className="bg-green-600/20 text-green-400">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      {testResponses.filter(r => r.status === 'success').length}
                    </Badge>
                    <Badge className="bg-yellow-600/20 text-yellow-400">
                      <XCircle className="h-3 w-3 mr-1" />
                      {testResponses.filter(r => r.status === 'declined').length}
                    </Badge>
                    <Badge className="bg-red-600/20 text-red-400">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      {testResponses.filter(r => r.status === 'error').length}
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {testResponses.map((response) => (
                    <div
                      key={response.id}
                      className={`p-3 rounded-lg border ${getStatusColor(response.status)}`}
                    >
                      <div className="flex items-start gap-3">
                        {getStatusIcon(response.status)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-sm">{response.cardNumber}</span>
                            <Badge variant="outline" className="text-xs">
                              {response.gatewayName}
                            </Badge>
                            {response.responseCode && (
                              <Badge variant="outline" className="text-xs font-mono">
                                Código: {response.responseCode}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm mt-1 font-medium">{response.message}</p>
                          
                          {/* Razón detallada del rechazo */}
                          {response.errorDetails && (
                            <div className="mt-2 p-2 bg-slate-900/50 rounded border border-slate-700">
                              <p className="text-xs text-slate-400">
                                <strong className="text-slate-300">Razón:</strong> {response.errorDetails}
                              </p>
                            </div>
                          )}
                          
                          {/* Código de autorización para aprobadas */}
                          {response.authCode && (
                            <div className="mt-2 p-2 bg-green-900/20 rounded border border-green-700/30">
                              <p className="text-xs text-green-400">
                                <strong>Código de Autorización:</strong> {response.authCode}
                              </p>
                            </div>
                          )}
                          
                          <div className="flex items-center gap-3 mt-2 text-xs opacity-70">
                            <span>{response.timestamp.toLocaleTimeString()}</span>
                            <span>{response.responseTime}ms</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <Button
                  onClick={clearResponses}
                  variant="outline"
                  className="mt-4 border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Limpiar Resultados
                </Button>
              </CardContent>
            </Card>
          )}

          {testResponses.length === 0 && (
            <Card className="border-slate-700 bg-slate-800/30">
              <CardContent className="p-8 text-center">
                <Activity className="h-12 w-12 mx-auto mb-3 text-slate-600" />
                <h3 className="text-lg font-semibold text-slate-400 mb-1">Sin resultados</h3>
                <p className="text-sm text-slate-500">
                  Ejecuta pruebas para ver los resultados aquí
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
