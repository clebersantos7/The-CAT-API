/// <reference types="cypress" />

// Plano de teste / O conjunto dos casos de testes
describe('PLANO DE TESTES: The Cat API - /VOTES', () => {

 // Variaveis globais
 const API_KEY = 'live_lfgf6vnxstRRmXqVXimTbgLlNGYXLGTb7ck2HCeh2Brlz4QyLGhwq0OufBHTpaTN';
 const USER_ID = 'demo-0.325726350726622164';
 const BASE_URL = 'https://api.thecatapi.com/v1';
 const ENDPOINT = '/votes';
 
 // Variável para guardar o ID do voto criado em cada teste.
 // Inicializado como null para indicar que nenhum voto foi criado ainda.
 let voteId = null;

 /**
 * HOOK DE LIMPEZA - Executa após cada teste ('it').
 * Garante que os dados criados durante o teste são apagados,
 * evitando o acúmulo desnecessário na base de dados.
 */
    afterEach(() => {
        // Verifica se um ID de voto foi salvo durante o teste atual.
        if (voteId) {
            cy.log(`[LIMPEZA AUTOMÁTICA] Apagando o voto com ID: ${voteId}`);
            cy.request({
                method: 'DELETE',
                url: `${BASE_URL}/votes/${voteId}`,
                headers: {
                    'Content-Type': 'application/json', // Config adicional
                    'x-api-key': API_KEY // API-KEY
                },
                failOnStatusCode: false // Permite que a limpeza continue mesmo se o DELETE falhar (ex: 404 se já foi apagado)
            }).then((response) => {
                // A limpeza deve retornar 200 (sucesso) ou 404 (já não existe), ambos são aceitáveis para a limpeza.
                if (response.status === 200) {
                    cy.log(`[LIMPEZA AUTOMÁTICA] Voto ${voteId} apagado com sucesso.`);
                } else if (response.status === 404) {
                    cy.log(`[LIMPEZA AUTOMÁTICA] Voto ${voteId} não encontrado (provavelmente já foi apagado ou não existia).`);
                } else {
                    cy.log(`[LIMPEZA AUTOMÁTICA] Falha ao apagar voto ${voteId}. Status: ${response.status}`);
                }
            });
            voteId = null; // Reseta o ID para o próximo teste
        } else {
            cy.log('[LIMPEZA AUTOMÁTICA] Nenhum voto para apagar neste teste.');
        }
    });

context('Casos de testes do método HTTP POST', () => { 

  // Casos de testes / A cada estrutura de it, é considerado um novo caso
  it('CASO DE TESTE #1 - Realiza o voto positivo (true) em uma imagem e verifica se a resposta da API retornou sucesso', () => {

  // Variaveis locais

    const IMAGE_ID = '8ciqdpaO5'; // Id especifico da imagem
    const VALUE = true; // True para voto positivo e false para voto negativo

    cy.request({

      method: 'POST', // Escolhe o metodo HTTP
      url: `${BASE_URL}`+`${ENDPOINT}`, // Base URL e Endpoint
      headers: { // São configuração adicionais para fazer o request (Exemplo de config adicional: api-key)
        'Content-Type': 'application/json', // Config adicional
        'x-api-key': API_KEY // API-KEY
              },

      body: {
        image_id: IMAGE_ID, // E o id da imagem (que esta sendo usado a variavel local)
        sub_id: USER_ID, // E o id do usuario que usa uma variavel global
        value: VALUE // E a especificacao do tipo de voto positivo/negativo (que esta sendo usaso a variavel local)
            },

            failOnStatusCode: false

    }).then((response) => { // Captura o response e guarda em uma variavel
        expect(response.status).to.eq(201); // Expect = "É esperado que..."
                                            // o response.status deve ser igual a 201
        expect(response.body).to.have.property('message', 'SUCCESS'); // o response.body tem que ter a propriedade "Chave" messege, e dentro dela, "Valor" de SUCCESS
        expect(response.body).to.have.property('id');  // o response.body tem que ter a propriedade "Chave"
          expect(response.body.id).to.not.be.null; // O valor de id não pode ser nulo
          expect(response.body.id).to.be.a('number'); // tem que ser um número
          expect(response.body.id).to.be.greaterThan(0);// tem que ser diferente de 0   
        voteId = response.body.id; // Salva o ID para limpeza no afterEach
      }); 
  });
  
  it('CASO DE TESTE #2 - Realiza o voto negativo (false) em uma imagem e verifica se a resposta da API retornou sucesso', () => {

    const IMAGE_ID = 'LSaDk6OjY';
    const VALUE = false;

    cy.request({

      method: 'POST',
      url: `${BASE_URL}`+`${ENDPOINT}`,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: {
        image_id: IMAGE_ID,
        sub_id: USER_ID,
        value: VALUE
      }
    }).then((response) => {
      
      expect(response.status).to.eq(201);
      expect(response.body).to.have.property('message', 'SUCCESS');
      expect(response.body).to.have.property('id');
        expect(response.body.id).to.not.be.null;
        expect(response.body.id).to.be.a('number');
        expect(response.body.id).to.be.greaterThan(0);
      voteId = response.body.id;
    });
  });

  it('CASO DE TESTE #3 - Deve votar negativo e depois positivo (mesma imagem) e o voto deve atualizar para o último votado', () => {
      const IMAGE_ID = 'cmo';

         cy.request({
             method: 'POST',
             url: `${BASE_URL}${ENDPOINT}`,
             headers: {
                 'Content-Type': 'application/json',
                 'x-api-key': API_KEY
            },
            body: {
                 image_id: IMAGE_ID,
                 sub_id: USER_ID,
                 value: false
            }

    }).then((response1) => {
        expect(response1.status).to.eq(201);
        expect(response1.body).to.have.property('message', 'SUCCESS');
        expect(response1.body).to.have.property('id');
        expect(response1.body.id).to.not.be.null;
        expect(response1.body.id).to.be.a('number');
        expect(response1.body.id).to.be.greaterThan(0);
          // PASSO 2: Realiza o segundo voto (positivo) DENTRO do .then() do primeiro
        cy.request({
            method: 'POST',
            url: `${BASE_URL}${ENDPOINT}`,
            headers: {
                   'Content-Type': 'application/json',
                   'x-api-key': API_KEY
            },
            body: {
                image_id: IMAGE_ID,
                sub_id: USER_ID,
                value: true
            }

    }).then((response2) => {
        const voteId1 = response2.body.id;

        expect(response2.status).to.eq(201);
        expect(voteId1).to.not.be.null; // Garante que recebemos um ID
         // PASSO 3: Verifica se o voto foi ATUALIZADO DENTRO do .then() do segundo
        cy.request({
            method: 'GET',
            url: `${BASE_URL}/votes/${voteId1}`, // Usa o ID salvo do primeiro voto
            headers:{
                   'Content-Type': 'application/json',
                   'x-api-key': API_KEY
            },

    }).then((response3) => {
        expect(response3.status).to.eq(200);
        expect(response3.body.image_id).to.eq(IMAGE_ID);
        expect(response3.body.value).to.eq(1);// A verificação principal: o valor foi atualizado para 1 (true)
        expect(voteId1).to.be.a('number');
        voteId = voteId1;
              });
          });
      });
  });

  it('CASO DE TESTE #4 - Tenta votar em uma imagem que não existe na base de dados e retorna erro', () => {
      const IMAGE_ID = 'Essa_imagem_não_existe';
      const VALUE = false;

      cy.request({ 
          method: 'POST',
          url: `${BASE_URL}${ENDPOINT}`,
          headers: {
              'Content-Type': 'application/json',
              'x-api-key': API_KEY
          },
          body: {
              image_id: IMAGE_ID,
              sub_id: USER_ID,
              value: VALUE
          },

          failOnStatusCode: false

      }).then((response) => {
          expect(response.status).to.eq(400);
          expect(response.body).to.have.property('id');
           expect(response.body.id).to.not.be.null;
           expect(response.body.id).to.be.a('number');
           expect(response.body.id).to.be.greaterThan(0);
          voteId = response.body.id;
      });
  });

  it('CASO DE TESTE #5 - Repetir 2 vezes o voto positivo (true) em image_id (VZ3qFLIe3) e verificar a resposta da API se aceita a duplicidade e cria um segundo novo voto, sem excluir o primeiro voto igual ao primeiro', () => {
      const IMAGE_ID = 'VZ3qFLIe3';

          cy.request({
          method: 'POST',
          url: `${BASE_URL}${ENDPOINT}`,
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': API_KEY
          },
          body: {
              image_id: IMAGE_ID,
              sub_id: USER_ID,
              value: true
          },

          failOnStatusCode: false

      }).then((response1) => {
        expect(response1.status).to.eq(201);
        expect(response1.body).to.have.property('message', 'SUCCESS');
        expect(response1.body).to.have.property('id');
        expect(response1.body.id).to.not.be.null;
        expect(response1.body.id).to.be.a('number');
        expect(response1.body.id).to.be.greaterThan(0);
          
              cy.request({
              method: 'POST',
              url: `${BASE_URL}${ENDPOINT}`,
              headers: {
                  'Content-Type': 'application/json',
                  'x-api-key': API_KEY
              },
              body: {
                  image_id: IMAGE_ID,
                  sub_id: USER_ID,
                  value: true
              }
            
          }).then((response2) => {
             const voteId1 = response2.body.id;

        expect(response1.status).to.eq(201);
      
        cy.request({
           method: 'GET',
           url: `${BASE_URL}/votes/${voteId1}`,
           headers: { 
                  'Content-Type': 'application/json',
                  'x-api-key': API_KEY,
              }

              }).then((response3) => {
                  expect(response3.status).to.eq(200);
                  expect(response3.body.image_id).to.eq(IMAGE_ID);
                  expect(response3.body.value).to.eq(1);
                  voteId = voteId1;
              });
          });
      });
  });

  it('CASO DE TESTE #6 - Tenta realizar um voto com a chave image_id vazia', () => {

    const IMAGE_ID = '';
    const VALUE = true; 

    cy.request({

      method: 'POST',
      url: `${BASE_URL}`+`${ENDPOINT}`, 
      headers: { 
        'Content-Type': 'application/json',
        'x-api-key': API_KEY 
      },

      body: {
        image_id: IMAGE_ID,
        sub_id: USER_ID,
        value: VALUE

        },
              failOnStatusCode: false

          }).then((response) => {
          expect(response.status).to.eq(400);
                   
    });
  });

  it('CASO DE TESTE #7 - Tenta realizar um voto com a chave image_id com caracteres especiais/extremo de tamanho e deve retornar erro', () => {


    const IMAGE_ID = '@@@###$$$___xxx';
    const VALUE = false;

    cy.request({

      method: 'POST',
      url: `${BASE_URL}`+`${ENDPOINT}`,
      headers: { 
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },

      body: {
        image_id: IMAGE_ID,
        sub_id: USER_ID,
        value: VALUE
      }

    }).then((response) => { 
          expect(response.status).to.eq(400);
          expect(response.body).to.have.property('id');
           expect(response.body.id).to.not.be.null;
           expect(response.body.id).to.be.a('number');
           expect(response.body.id).to.be.greaterThan(0);
          voteId = response.body.id;
    });
  });

  it('CASO DE TESTE #8 - Realiza o voto com o sub-id vazio e a resposta da API retornar mensagem de erro', () => {

    const IMAGE_ID = 'aaxNf4D0H';
    const VALUE = true;

    cy.request({
      method: 'POST',
      url: `${BASE_URL}`+`${ENDPOINT}`,
      headers: { 
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },

      body: {
        image_id: IMAGE_ID,
        sub_id: '',
        value: VALUE
      },
              failOnStatusCode: false
              
          }).then((response) => {
          expect(response.status).to.eq(400);
    });
  });

  it('CASO DE TESTE #9 - Realiza o voto com o value vazio e deve retornar erro', () => {
    
    const IMAGE_ID = 'GAmy2bg8G';
    const VALUE = '';

    cy.request({

      method: 'POST',
      url: `${BASE_URL}`+`${ENDPOINT}`,
      headers: { 
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },

      body: {
        image_id: IMAGE_ID,
        sub_id: USER_ID,
        value: 'VALUE'
      },
                  
          }).then((response) => {
          expect(response.status).to.eq(400);
    });
  });

  it('CASO DE TESTE #10 - Realiza o voto com o value com tipo inválido e a deve retornar erro', () => {

    const IMAGE_ID = 'GAmy2bg8G';
    const VALUE = 'yes';
 
    cy.request({

      method: 'POST',
      url: `${BASE_URL}`+`${ENDPOINT}`,
      headers: { 
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },

      body: {
        image_id: IMAGE_ID,
        sub_id: USER_ID,
        value: VALUE
      },
                    
          }).then((response) => {
          expect(response.status).to.eq(400);
    });
  });

  it('CASO DE TESTE #11 - Realiza o voto com o body Json mal formatado e a resposta da API deve retornar erro', () => {


    const IMAGE_ID = 'aaxNf4D0H';
    const VALUE = true;

    cy.request({

      method: 'POST',
      url: `${BASE_URL}`+`${ENDPOINT}`,
      headers: { 
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },

      body: {
        
        value: 'fgjfygjfyjy hdn ' 
        
      },
              failOnStatusCode: false
              
          }).then((response) => {
          expect(response.status).to.eq(400);
    });
  });

  it('CASO DE TESTE #12 - Realiza o voto sem autenticação (sem API key) e a resposta da API deve retornar erro', () => {
      const IMAGE_ID = 'Rl39SPjDO';
      const VALUE = false;

      cy.request({
          method: 'POST',
          url: `${BASE_URL}${ENDPOINT}`,
          headers: {
              'Content-Type': 'application/json',
              'x-api-key': ''
          },
          body: {
              image_id: IMAGE_ID,
              sub_id: USER_ID,
              value: VALUE
          },
              failOnStatusCode: false
              
          }).then((response) => {
          expect(response.status).to.eq(401);
    });
  });

  it('CASO DE TESTE #13 - Realiza o voto com API key inválida e a resposta da API deve retornar erro', () => {
    
      const IMAGE_ID = 'Rl39SPjDO';
      const VALUE = true;

      cy.request({
          method: 'POST',
          url: `${BASE_URL}${ENDPOINT}`,
          headers: {
              'Content-Type': 'application/json',
              'x-api-key': 'não tem nada'
          },
          body: {
              image_id: IMAGE_ID,
              sub_id: USER_ID,
              value: VALUE
          },
              failOnStatusCode: false
              
          }).then((response) => {
          expect(response.status).to.eq(401);
     });
   });
  });
  
context('Casos de testes do Método HTTP GET', () => { 

  it('CASO DE TESTE #1 - Tentar realizar a busca de voto específico na base de dados', () => {
    
      const VOTE_ID = '1326451';

        cy.request({
          method: 'GET',
          url: `${BASE_URL}/votes/${VOTE_ID}`,
          headers: { 
                 'Content-Type': 'application/json',
                 'x-api-key': API_KEY,
              },

              failOnStatusCode: false

          }).then((response) => {
          expect(response.status).to.eq(200);
    });
  });

  it('CASO DE TESTE #2 - Tentar realizar a busca de voto específico que não existe em nenhuma base de dados', () => {
    
      const VOTE_ID = '000328423429';

        cy.request({
          method: 'GET',
          url: `${BASE_URL}/votes/${VOTE_ID}`,
          headers: { 
                 'Content-Type': 'application/json',
                 'x-api-key': API_KEY,
              },
              
              failOnStatusCode: false

          }).then((response) => {
          expect(response.status).to.eq(404);
    });
  });

  it('CASO DE TESTE #3 - Deve consultar todos os votos de um usuário específico', () => {
    // -- PASSO 1: SETUP - Criar alguns dados para garantir que a busca retornará algo --
    // Vamos criar dois votos para ter uma lista para consultar.
    const IMAGE_ID = 'egr';
    const VALUE = false;

    cy.request({
        method: 'POST',
        url: `${BASE_URL}${ENDPOINT}`,
        headers: { 
               'Content-Type': 'application/json',
               'x-api-key': API_KEY,
              },
        body: { 
          image_id: IMAGE_ID, 
          sub_id: USER_ID, 
          value: VALUE
        },
        failOnStatusCode: false

    }).then(response => {
        // Guarda o ID para a limpeza automática do afterEach
        voteId = response.body.id; 
    });
    // Criando o segundo voto
    cy.request({
        method: 'POST',
        url: `${BASE_URL}${ENDPOINT}`,
        headers:  { 
                 'Content-Type': 'application/json',
                 'x-api-key': API_KEY,
              },
        body: { 
          image_id: IMAGE_ID, 
          sub_id: USER_ID, 
          value: VALUE
        },
    }); // Não precisamos do .then() aqui se não formos usar a resposta imediatamente
    // -- PASSO 2: AÇÃO - Fazer a consulta de todos os votos do nosso usuário --
    cy.request({
        method: 'GET',
        // A URL agora tem um parâmetro de consulta para filtrar pelo nosso usuário
        url: `${BASE_URL}${ENDPOINT}?sub_id=${USER_ID}`,
        headers: {
                 'Content-Type': 'application/json',
                 'x-api-key': API_KEY,
        }
    }).then((response) => {
        // -- PASSO 3: VERIFICAÇÃO - Validar a lista de votos recebida --
        // 1. Verifica se a requisição foi um sucesso
        expect(response.status).to.eq(200);
        // 2. A verificação MAIS IMPORTANTE: O corpo da resposta deve ser uma LISTA (array)
        expect(response.body).to.be.an('array');
        // 3. Como criamos votos, a lista não deve estar vazia
        expect(response.body).to.not.be.empty;
        // 4. Verifica o conteúdo de um dos itens da lista (vamos pegar o primeiro, de índice 0)
        // Isso garante que os objetos dentro da lista têm a estrutura correta.
        const firstVote = response.body[0];
        expect(firstVote).to.have.property('id');
        expect(firstVote).to.have.property('image_id');
        expect(firstVote).to.have.property('value');
        // 5. Verifica se todos os votos retornados são realmente do nosso usuário
        response.body.forEach(vote => {
            expect(vote.sub_id).to.eq(USER_ID);
    });
  });
});

context('Casos de testes do Método HTTP DELETE', () => { 

  it('CASO DE TESTE #1 - Tentar deletar voto que não está listado no base de dados', () => {

    const VOTE_ID = '1326452';

    cy.request({
        method: 'DELETE',
        url: `${BASE_URL}/votes/${VOTE_ID}`,
        headers: { 
                'Content-Type': 'application/json',
                'x-api-key': API_KEY,
                },
        failOnStatusCode: false

            }).then((response) => {
            expect(response.status).to.eq(404);
          });
        }); 

  it('CASO DE TESTE #2 - Tentar deletar voto que está listado no base de dados', () => {

    const IMAGE_ID = 'dg7';
    const VALUE = false;

    cy.request({

      method: 'POST',
      url: `${BASE_URL}`+`${ENDPOINT}`,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: {
        image_id: IMAGE_ID,
        sub_id: USER_ID,
        value: VALUE
      }
    }).then((response) => {
      const VOTE_ID = response.body.id;

      expect(response.status).to.eq(201);
      expect(response.body).to.have.property('message', 'SUCCESS');
      expect(response.body).to.have.property('id');
        expect(response.body.id).to.not.be.null;
        expect(response.body.id).to.be.a('number');
        expect(response.body.id).to.be.greaterThan(0);

    cy.request({
        method: 'DELETE',
        url: `${BASE_URL}/votes/${VOTE_ID}`,
        headers: { 
                'Content-Type': 'application/json',
                'x-api-key': API_KEY,
                },
        failOnStatusCode: false

            }).then((response) => {
            expect(response.status).to.eq(200);
          });
        });
      });
    });
  });
});