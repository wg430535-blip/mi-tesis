// Gestor de proxies para pruebas distribuidas
import { useState } from 'react';
import { 
  Network, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  RefreshCw,
  Globe,
  Shield,
  Server,
  Upload,
  Download,
  Play,
  Clock,
  MapPin,
  Search,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useProxies } from '@/hooks/useProxies';
import { toast } from 'sonner';
import type { Proxy } from '@/types';

export function ProxyManager() {
  const {
    proxies,
    autoRotate,
    activeCount,
    isScanning,
    scanProgress,
    setAutoRotate,
    addProxy,
    removeProxy,
    toggleProxy,
    testProxy,
    testAllProxies,
    scanPublicProxies,
    addRandomProxies,
    clearAllProxies,
    enableAllProxies,
    disableAllProxies,
    importProxies,
    exportProxies,
  } = useProxies();

  const [newProxy, setNewProxy] = useState({
    host: '',
    port: 8080,
    username: '',
    password: '',
    protocol: 'http' as Proxy['protocol']
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [testingProxy, setTestingProxy] = useState<string | null>(null);
  const [importData, setImportData] = useState('');

  const handleAddProxy = () => {
    if (!newProxy.host) {
      toast.error('El host es requerido');
      return;
    }

    addProxy({
      host: newProxy.host,
      port: newProxy.port,
      username: newProxy.username || undefined,
      password: newProxy.password || undefined,
      protocol: newProxy.protocol,
      isActive: true
    });

    setNewProxy({
      host: '',
      port: 8080,
      username: '',
      password: '',
      protocol: 'http'
    });

    setIsDialogOpen(false);
    toast.success('Proxy agregado exitosamente');
  };

  const handleTestProxy = async (proxy: Proxy) => {
    setTestingProxy(proxy.id);
    try {
      const success = await testProxy(proxy);
      if (success) {
        toast.success(`Proxy ${proxy.host}:${proxy.port} funciona correctamente`);
      } else {
        toast.error(`Proxy ${proxy.host}:${proxy.port} no responde`);
      }
    } finally {
      setTestingProxy(null);
    }
  };

  const handleTestAll = async () => {
    toast.info('Probando todos los proxies...');
    await testAllProxies();
    toast.success('Pruebas completadas');
  };

  const handleScanPublic = async () => {
    toast.info('Escaneando proxies públicos...');
    const count = await scanPublicProxies();
    toast.success(`Escaneo completado. ${count} proxies funcionando agregados.`);
  };

  const handleAddRandom = () => {
    addRandomProxies(5);
    toast.success('5 proxies aleatorios agregados');
  };

  const handleImport = () => {
    const count = importProxies(importData);
    if (count > 0) {
      toast.success(`${count} proxies importados`);
      setImportData('');
      setIsImportDialogOpen(false);
    } else {
      toast.error('No se pudieron importar proxies. Verifica el formato');
    }
  };

  const handleExport = () => {
    const data = exportProxies();
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proxies-${Date.now()}.txt`;
    a.click();
    toast.success('Proxies exportados');
  };

  const getProtocolIcon = (protocol: string) => {
    switch (protocol) {
      case 'https': return '🔒';
      case 'socks4': return '🧦';
      case 'socks5': return '🧦';
      default: return '🌐';
    }
  };

  const getLatencyColor = (latency?: number) => {
    if (!latency) return 'text-slate-400';
    if (latency < 200) return 'text-green-400';
    if (latency < 500) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-100">
            <Network className="h-5 w-5" />
            Gestor de Proxies
          </CardTitle>
          <CardDescription className="text-slate-400">
            Configura y gestiona proxies para pruebas distribuidas de seguridad
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Badge className="bg-green-600/20 text-green-400">
                <Check className="h-3 w-3 mr-1" />
                {activeCount} Activos
              </Badge>
              <Badge className="bg-slate-600/20 text-slate-400">
                <Server className="h-3 w-3 mr-1" />
                {proxies.length} Total
              </Badge>
            </div>
            
            <div className="flex items-center gap-2 ml-auto">
              <Switch
                checked={autoRotate}
                onCheckedChange={setAutoRotate}
                id="auto-rotate"
              />
              <Label htmlFor="auto-rotate" className="text-slate-300 cursor-pointer">
                Rotación Automática
              </Label>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Proxy
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-slate-700">
                <DialogHeader>
                  <DialogTitle className="text-slate-100">Agregar Nuevo Proxy</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-slate-300">Host</Label>
                    <Input
                      placeholder="proxy.ejemplo.com"
                      value={newProxy.host}
                      onChange={(e) => setNewProxy({ ...newProxy, host: e.target.value })}
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-slate-300">Puerto</Label>
                    <Input
                      type="number"
                      value={newProxy.port}
                      onChange={(e) => setNewProxy({ ...newProxy, port: parseInt(e.target.value) || 8080 })}
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-slate-300">Protocolo</Label>
                    <Select
                      value={newProxy.protocol}
                      onValueChange={(v) => setNewProxy({ ...newProxy, protocol: v as Proxy['protocol'] })}
                    >
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-slate-100">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        <SelectItem value="http">HTTP</SelectItem>
                        <SelectItem value="https">HTTPS</SelectItem>
                        <SelectItem value="socks4">SOCKS4</SelectItem>
                        <SelectItem value="socks5">SOCKS5</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-slate-300">Usuario (opcional)</Label>
                    <Input
                      value={newProxy.username}
                      onChange={(e) => setNewProxy({ ...newProxy, username: e.target.value })}
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-slate-300">Contraseña (opcional)</Label>
                    <Input
                      type="password"
                      value={newProxy.password}
                      onChange={(e) => setNewProxy({ ...newProxy, password: e.target.value })}
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  
                  <Button onClick={handleAddProxy} className="w-full bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar Proxy
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              onClick={handleScanPublic}
              disabled={isScanning}
              variant="outline"
              className="border-green-600 text-green-400 hover:bg-green-600/20"
            >
              {isScanning ? (
                <Activity className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              {isScanning ? 'Escaneando...' : 'Escanear Públicos'}
            </Button>

            <Button
              onClick={handleAddRandom}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Aleatorios
            </Button>

            <Button
              onClick={handleTestAll}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Play className="h-4 w-4 mr-2" />
              Probar Todos
            </Button>

            <Button
              onClick={enableAllProxies}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Check className="h-4 w-4 mr-2" />
              Activar Todos
            </Button>

            <Button
              onClick={disableAllProxies}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <X className="h-4 w-4 mr-2" />
              Desactivar
            </Button>

            <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Importar
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-slate-700 max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-slate-100">Importar Proxies</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <textarea
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    placeholder="host:puerto&#10;host:puerto&#10;..."
                    className="w-full h-48 bg-slate-700 border-slate-600 text-slate-100 rounded-lg p-4 font-mono text-sm"
                  />
                  <Button onClick={handleImport} className="w-full bg-blue-600 hover:bg-blue-700">
                    <Upload className="h-4 w-4 mr-2" />
                    Importar
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              onClick={handleExport}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>

            {proxies.length > 0 && (
              <Button
                onClick={clearAllProxies}
                variant="destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Limpiar
              </Button>
            )}
          </div>

          {isScanning && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">Escaneando proxies públicos...</span>
                <span className="text-slate-400">{scanProgress}%</span>
              </div>
              <Progress value={scanProgress} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {proxies.length > 0 && (
        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-slate-100">Lista de Proxies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {proxies.map((proxy) => (
                <div
                  key={proxy.id}
                  className={`p-3 rounded-lg border transition-all ${
                    proxy.isActive
                      ? 'border-green-500/30 bg-green-500/10'
                      : 'border-slate-600 bg-slate-700/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {proxy.isActive ? (
                        <Shield className="h-5 w-5 text-green-500" />
                      ) : (
                        <Globe className="h-5 w-5 text-slate-500" />
                      )}
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-slate-100">
                            {proxy.protocol}://{proxy.host}:{proxy.port}
                          </span>
                          <Badge variant="outline" className="text-xs capitalize">
                            {getProtocolIcon(proxy.protocol)} {proxy.protocol}
                          </Badge>
                          {proxy.country && (
                            <Badge variant="outline" className="text-xs">
                              <MapPin className="h-3 w-3 mr-1" />
                              {proxy.country}
                            </Badge>
                          )}
                        </div>
                        {proxy.username && (
                          <p className="text-xs text-slate-400">
                            Auth: {proxy.username}:****
                          </p>
                        )}
                        {proxy.latency && (
                          <p className={`text-xs ${getLatencyColor(proxy.latency)}`}>
                            <Clock className="h-3 w-3 inline mr-1" />
                            {proxy.latency}ms
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => handleTestProxy(proxy)}
                        disabled={testingProxy === proxy.id}
                        variant="outline"
                        size="sm"
                        className="border-slate-600 text-slate-300"
                      >
                        {testingProxy === proxy.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Check className="h-4 w-4" />
                        )}
                        Probar
                      </Button>
                      
                      <Switch
                        checked={proxy.isActive}
                        onCheckedChange={() => toggleProxy(proxy.id)}
                      />
                      
                      <Button
                        onClick={() => removeProxy(proxy.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {proxies.length === 0 && (
        <Card className="border-slate-700 bg-slate-800/30">
          <CardContent className="p-8 text-center">
            <Network className="h-12 w-12 mx-auto mb-3 text-slate-600" />
            <h3 className="text-lg font-semibold text-slate-400 mb-1">No hay proxies</h3>
            <p className="text-sm text-slate-500 mb-4">
              Agrega proxies manualmente o escanea proxies públicos para comenzar
            </p>
            <div className="flex gap-2 justify-center">
              <Button onClick={handleScanPublic} className="bg-green-600 hover:bg-green-700">
                <Search className="h-4 w-4 mr-2" />
                Escanear Proxies Públicos
              </Button>
              <Button onClick={handleAddRandom} variant="outline" className="border-slate-600">
                <RefreshCw className="h-4 w-4 mr-2" />
                Aleatorios
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
