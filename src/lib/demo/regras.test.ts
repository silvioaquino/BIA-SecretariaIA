import { test } from "node:test";
import assert from "node:assert/strict";
import { decidirRota, ehPalavraDemo, ehSair } from "./regras";

test("palavra DEMO: só a mensagem inteira", () => {
  assert.equal(ehPalavraDemo("DEMO"), true);
  assert.equal(ehPalavraDemo(" demo! "), true);
  assert.equal(ehPalavraDemo("Quero testar"), true);
  assert.equal(ehPalavraDemo("Testar a BIA"), true);
  assert.equal(ehPalavraDemo("vi a demo, achei legal"), false);
  assert.equal(ehPalavraDemo("democracia"), false);
});

test("SAIR", () => {
  assert.equal(ehSair("SAIR"), true);
  assert.equal(ehSair("sair."), true);
  assert.equal(ehSair("Parar demo"), true);
  assert.equal(ehSair("quero sair mais cedo amanhã"), false);
});

test("rota: demo desligada sempre normal", () => {
  assert.equal(decidirRota({ ligada: false, emSessao: true, fromMe: false, texto: "oi" }), "normal");
  assert.equal(decidirRota({ ligada: false, emSessao: false, fromMe: false, texto: "DEMO" }), "normal");
});

test("rota: em sessão vai para a Completa, SAIR encerra", () => {
  assert.equal(decidirRota({ ligada: true, emSessao: true, fromMe: false, texto: "quanto custa a limpeza?" }), "completa");
  assert.equal(decidirRota({ ligada: true, emSessao: true, fromMe: true, texto: "assumi aqui" }), "completa");
  assert.equal(decidirRota({ ligada: true, emSessao: true, fromMe: false, texto: "SAIR" }), "sair_demo");
  // a própria equipe/IA escrevendo "sair" não encerra
  assert.equal(decidirRota({ ligada: true, emSessao: true, fromMe: true, texto: "sair" }), "completa");
});

test("rota: fora da sessão, DEMO abre; o resto segue normal", () => {
  assert.equal(decidirRota({ ligada: true, emSessao: false, fromMe: false, texto: "DEMO" }), "abrir_demo");
  assert.equal(decidirRota({ ligada: true, emSessao: false, fromMe: true, texto: "DEMO" }), "normal");
  assert.equal(decidirRota({ ligada: true, emSessao: false, fromMe: false, texto: "oi, tudo bem?" }), "normal");
});
