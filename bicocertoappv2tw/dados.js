"use strict";
// PARCEIROS DE EXEMPLO. Para adicionar um parceiro real: copie um bloco, troque os dados
// e use o WhatsApp com 55 + DDD + número. Tire "exemplo: true" para sumir o selo.
const parceiros = [
  { id: "p1", tipo: "material", nome: "Casa do Construtor", cidade: "Aracaju", horario: "Seg–Sáb, 7h às 17h", entrega: true, telefone: "5579999991001", exemplo: true },
  { id: "p2", tipo: "material", nome: "Depósito Nova Obra", cidade: "Nossa Senhora do Socorro", horario: "Seg–Sex, 7h às 18h", entrega: false, telefone: "5579999991002", exemplo: true },
  { id: "p3", tipo: "locadora", nome: "LocaObra Aracaju", cidade: "Aracaju", horario: "Seg–Sáb, 7h às 17h", entrega: true, telefone: "5579999991003", exemplo: true },
  { id: "p4", tipo: "locadora", nome: "Equipa Já", cidade: "São Cristóvão", horario: "Seg–Sex, 8h às 17h", entrega: true, telefone: "5579999991004", exemplo: true }
];

// Material: preco por unidade. Locadora: preco = diária, semanal e caucao são opcionais.
const itens = [
  { id: "m1", parceiroId: "p1", nome: "Cimento CP-II 50 kg", un: "saco", preco: 38 },
  { id: "m2", parceiroId: "p1", nome: "Areia média", un: "m³", preco: 120 },
  { id: "m3", parceiroId: "p1", nome: "Tijolo 8 furos", un: "milheiro", preco: 950 },
  { id: "m4", parceiroId: "p1", nome: "Tinta acrílica 18 L", un: "lata", preco: 289 },
  { id: "m5", parceiroId: "p2", nome: "Cimento CP-II 50 kg", un: "saco", preco: 36.5 },
  { id: "m6", parceiroId: "p2", nome: "Tubo PVC 100 mm", un: "barra", preco: 74 },
  { id: "m7", parceiroId: "p2", nome: "Argamassa AC-II 20 kg", un: "saco", preco: 24 },
  { id: "l1", parceiroId: "p3", nome: "Betoneira 400 L", preco: 90, semanal: 480, caucao: 300 },
  { id: "l2", parceiroId: "p3", nome: "Andaime (módulo)", preco: 12, semanal: 60 },
  { id: "l3", parceiroId: "p3", nome: "Martelete demolidor", preco: 110, semanal: 560, caucao: 400 },
  { id: "l4", parceiroId: "p4", nome: "Compactador de solo", preco: 150, semanal: 800, caucao: 500 },
  { id: "l5", parceiroId: "p4", nome: "Serra de bancada", preco: 70, semanal: 380 }
];
