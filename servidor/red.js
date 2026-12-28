// Ordena las direcciones IPv4 del PC para mostrar primero la que ve el teléfono o la tablet:
// Wi-Fi/Ethernet reales con 192.168.x → 10.x → 172.16–31.x; al final (o fuera) las virtuales
// (VirtualBox, VMware, Hyper-V/WSL "vEthernet", Docker, Bluetooth) y las 169.254.x sin red.
'use strict';
function puntaje(nombre, ip) {
  if (/^169\.254\./.test(ip) || /^127\./.test(ip)) return -100;
  let s = 0;
  if (/vethernet|virtualbox|vmware|hyper-v|wsl|docker|loopback|bluetooth|tailscale|zerotier|vpn|tap|tun/i.test(nombre)) s -= 50;
  if (/wi-?fi|wlan|wireless|inal[aá]mbrica/i.test(nombre)) s += 20;
  else if (/ethernet|eth|local/i.test(nombre)) s += 10;
  if (/^192\.168\./.test(ip)) s += 15; else if (/^10\./.test(ip)) s += 8; else if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) s += 3;
  return s;
}
function ordenarIPs(lista) { // lista: [{nombre, ip}]
  return lista.filter(x => puntaje(x.nombre, x.ip) > -100).sort((a, b) => puntaje(b.nombre, b.ip) - puntaje(a.nombre, a.ip)).map(x => x.ip);
}
module.exports = { ordenarIPs, puntaje };
