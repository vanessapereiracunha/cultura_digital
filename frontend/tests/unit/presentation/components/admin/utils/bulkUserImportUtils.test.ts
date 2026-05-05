import { describe, expect, it } from 'vitest';
import { parseCsvContentWithReport } from '@/presentation/pages/admin/usuarios/utils/bulkUserImportUtils';

const municipalityMap = [
  { id: 'mun-1', name: 'centro', state: 'sp' },
  { id: 'mun-2', name: 'lapa', state: 'sp' },
];

describe('bulkUserImportUtils', () => {
  describe('parseCsvContentWithReport', () => {
    it('deve parsear CSV válido com separador por vírgula', () => {
      const csv = [
        'nome,email,telefone,endereco,municipio,uf,disciplinas',
        'Maria,maria@teste.com,(11) 99999-9999,Rua A,Centro,SP,Matemática|Ciências',
      ].join('\n');

      const result = parseCsvContentWithReport(csv, municipalityMap);

      expect(result.failed).toHaveLength(0);
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0]).toEqual(
        expect.objectContaining({
          name: 'Maria',
          email: 'maria@teste.com',
          municipalityId: 'mun-1',
          authorizedDisciplines: ['Matemática', 'Ciências'],
        })
      );
    });

    it('deve suportar CSV com separador por ponto e vírgula', () => {
      const csv = [
        'nome;email;municipio;uf;disciplinas',
        'João;joao@teste.com;Lapa;SP;História|Geografia',
      ].join('\n');

      const result = parseCsvContentWithReport(csv, municipalityMap);

      expect(result.failed).toHaveLength(0);
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0]).toEqual(
        expect.objectContaining({
          name: 'João',
          email: 'joao@teste.com',
          municipalityId: 'mun-2',
          authorizedDisciplines: ['História', 'Geografia'],
        })
      );
    });

    it('deve continuar processamento quando uma linha for inválida', () => {
      const csv = [
        'nome,email,municipio,uf,disciplinas',
        'Ana,ana@teste.com,Centro,SP,Matemática',
        'Bruno,bruno@teste.com,Inexistente,SP,Ciências',
      ].join('\n');

      const result = parseCsvContentWithReport(csv, municipalityMap);

      expect(result.rows).toHaveLength(1);
      expect(result.rows[0].email).toBe('ana@teste.com');
      expect(result.failed).toHaveLength(1);
      expect(result.failed[0]).toEqual(
        expect.objectContaining({
          name: 'Bruno',
          email: 'bruno@teste.com',
        })
      );
    });

    it('deve marcar falha quando nome ou email estiver ausente', () => {
      const csv = [
        'nome,email,municipio,uf,disciplinas',
        ',semnome@teste.com,Centro,SP,Matemática',
        'Carlos,,Centro,SP,Matemática',
      ].join('\n');

      const result = parseCsvContentWithReport(csv, municipalityMap);

      expect(result.rows).toHaveLength(0);
      expect(result.failed).toHaveLength(2);
      expect(result.failed[0].reason).toBe('Nome e email são obrigatórios');
      expect(result.failed[1].reason).toBe('Nome e email são obrigatórios');
    });

    it('deve lançar erro quando faltar cabeçalho obrigatório', () => {
      const csv = [
        'nome,telefone,municipio,uf,disciplinas',
        'Maria,(11) 99999-9999,Centro,SP,Matemática',
      ].join('\n');

      expect(() => parseCsvContentWithReport(csv, municipalityMap)).toThrow(
        'O CSV precisa conter as colunas nome e email'
      );
    });
  });
});
