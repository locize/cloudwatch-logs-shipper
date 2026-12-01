/* eslint-disable @stylistic/no-tabs */
import should from 'should'
import getLogs, { matchesRule, compileDropRules, isRoutineReport, NOTABLE_REPORT, REPORT } from '../lib/getLogs.js'

describe('getLogs', () => {
  const testEvent = {
    messageType: 'DATA_MESSAGE',
    owner: '000000000000',
    logGroup: '/aws/lambda/test-log-group',
    logStream: 'test-log-stream',
    subscriptionFilters: ['test-filter'],
    logEvents: [
      {
        id: '01234567890123456789012345678901234567890123456789012345',
        timestamp: 1484275477103,
        message:
          '{"http_user_agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_12_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/55.0.2883.95 Safari/537.36","real_ip":"8.8.8.8"}'
      },
      {
        id: '12345678901234567890123456789012345678901234567890123456',
        timestamp: 1484275477113,
        message: '[ERROR] Example error message.'
      }]
  }

  it('should work as expected', () => {
    const logs = getLogs(testEvent)
    should(logs).length(2)
    should(logs[0]).have.property('@timestamp')
    should(logs[0]).have.property('real_ip', '8.8.8.8')
    should(logs[0]).have.property('logGroup', '/aws/lambda/test-log-group')
    should(logs[0]).have.property('functionName', 'test-log-group')
    should(logs[1]).have.property('@timestamp')
    should(logs[1]).have.property('message', testEvent.logEvents[1].message)
    should(logs[1]).have.property('logGroup', '/aws/lambda/test-log-group')
    should(logs[1]).have.property('functionName', 'test-log-group')
  })

  describe('of node.js json output', () => {
    const testEvent = {
      messageType: 'DATA_MESSAGE',
      owner: '000000000000',
      logGroup: 'test-log-group',
      logStream: 'test-log-stream',
      subscriptionFilters: ['test-filter'],
      logEvents: [
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: `2019-04-05T13:30:48.634Z	00dc790e-2a09-4d3d-97f9-8d7d81dd231f	ERROR	Unhandled Promise Rejection
{
    "errorType": "Runtime.UnhandledPromiseRejection",
    "errorMessage": "TypeError: Cannot read property 'claims' of undefined",
    "stack": [
        "Runtime.UnhandledPromiseRejection: TypeError: Cannot read property 'claims' of undefined",
        "    at process.on (/var/runtime/index.js:29:13)",
        "    at process.emit (events.js:198:13)",
        "    at process.EventEmitter.emit (domain.js:448:20)",
        "    at emitPromiseRejectionWarnings (internal/process/promises.js:119:20)",
        "    at process._tickCallback (internal/process/next_tick.js:69:34)"
    ],
    "reason": {
        "errorType": "TypeError",
        "errorMessage": "Cannot read property 'claims' of undefined",
        "stack": [
            "TypeError: Cannot read property 'claims' of undefined",
            "    at Object.<anonymous> (/var/task/lib/enhanceResponse.js:113:52)",
            "    at hookIterator (/var/task/node_modules/fastify/lib/hooks.js:124:10)",
            "    at next (/var/task/node_modules/fastify/lib/hooks.js:70:20)",
            "    at handleResolve (/var/task/node_modules/fastify/lib/hooks.js:77:5)",
            "    at process._tickCallback (internal/process/next_tick.js:68:7)"
        ]
    },
    "promise": {}
}`
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message:
            `2019-04-05T13:30:48.634Z	00dc790e-2a09-4d3d-97f9-8d7d81dd231e
{
    "message": "dev | user 3a511eb7-8927-4941-abe8-fa09d0036db7 called GET /api/echo",
    "environment": "dev",
    "userId": "3a511eb7-8927-4941-abe8-fa09d0036db7",
    "method": "GET",
    "url": "/api/echo",
    "origin": "http://localhost:9000/cognito-test.html",
    "sourceIp": "83.73.226.2",
    "country": "CH",
    "x-amzn-trace-id": "Root=1-5ca75888-20aa791a9984ce2670ad9bc6"
}`
        },
        {
          id: '01234567890123456789012345678901234567890123456789012346',
          timestamp: 1484275477104,
          message:
            `2019-04-05T13:30:48.635Z	00dc790e-2a09-4d3d-97f9-8d7d81dd231e
{
    "message": "dev | user 3a511eb7-8927-4941-abe8-fa09d0036db7 called GET /api/echo",
    "environment": "dev",
    "userId": "3a511eb7-8927-4941-abe8-fa09d0036db7",
    "method": "GET",
    "url": "/api/echo",
    "origin": "http://localhost:9000/cognito-test.html",
    "sourceIp": "83.73.226.2",
    "country": "CH",
    "x-amzn-trace-id": "Root=1-5ca75888-20aa791a9984ce2670ad9bc6"
}`
        },
        {
          id: '01234567890123456789012345678901234567890123456389012324',
          timestamp: 1484275497106,
          message: `2020-03-09T18:27:45.244Z	eb2685ce-6078-4f95-8180-1601153d2692	ERROR	Invoke Error 	
          {
              "errorType": "Error",
              "errorMessage": "No or wrong argument!",
              "stack": [
                  "Error: No or wrong argument!",
                  "    at module.exports (/var/task/lib/getBearerAuthParam.js:2:48)",
                  "    at Runtime.exports.handler (/var/task/lambda.js:58:18)",
                  "    at Runtime.handleOnce (/var/runtime/Runtime.js:66:25)"
              ]
          }`
        },
        {
          id: '02334567890123456789012345678901234567890123456789012345',
          timestamp: 1584275477103,
          message:
          `2020-03-28T15:20:09.673Z	ce3fe71f-4e3c-4701-a269-25ba9616728f	ERROR	Unhandled Promise Rejection 	
{
    "errorType": "Runtime.UnhandledPromiseRejection",
    "errorMessage": "TypeError: Cannot read property 'toJSON' of undefined",
    "reason": {
        "errorType": "TypeError",
        "errorMessage": "Cannot read property 'toJSON' of undefined",
        "stack": [
            "TypeError: Cannot read property 'toJSON' of undefined",
            "    at $maini (eval at build (/var/task/node_modules/fast-json-stringify/index.js:136:20), <anonymous>:98:30)",
            "    at Object.$main (eval at build (/var/task/node_modules/fast-json-stringify/index.js:136:20), <anonymous>:88:17)",
            "    at serialize (/var/task/node_modules/fastify/lib/validation.js:132:41)",
            "    at preserializeHookEnd (/var/task/node_modules/fastify/lib/reply.js:304:15)",
            "    at next (/var/task/node_modules/fastify/lib/hooks.js:103:7)",
            "    at handleResolve (/var/task/node_modules/fastify/lib/hooks.js:114:5)",
            "    at processTicksAndRejections (internal/process/task_queues.js:97:5)"
        ]
    },
    "promise": {},
    "stack": [
        "Runtime.UnhandledPromiseRejection: TypeError: Cannot read property 'toJSON' of undefined",
        "    at process.<anonymous> (/var/runtime/index.js:35:15)",
        "    at process.emit (events.js:311:20)",
        "    at process.EventEmitter.emit (domain.js:482:12)",
        "    at processPromiseRejections (internal/process/promises.js:209:33)",
        "    at processTicksAndRejections (internal/process/task_queues.js:98:32)"
    ]
}`
        },
        {
          id: '01232567890123456789012345678901234567890123456789012345',
          timestamp: 1584275477103,
          message:
            '2021-09-02T08:08:47.102Z\tundefined\tERROR\tUncaught Exception \t{"errorType":"Error","errorMessage":"Must use import to load ES Module: /var/task/node_modules/node-fetch/src/index.js\\nrequire() of ES modules is not supported.\\nrequire() of /var/task/node_modules/node-fetch/src/index.js from /var/task/lib/project/lib/extendWithLocalistarsProjectInfos.js is an ES module file as it is a .js file whose nearest parent package.json contains \\"type\\": \\"module\\" which defines all .js files in that package scope as ES modules.\\nInstead rename index.js to end in .cjs, change the requiring code to use import(), or remove \\"type\\": \\"module\\" from /var/task/node_modules/node-fetch/package.json.\\n","code":"ERR_REQUIRE_ESM","stack":["Error [ERR_REQUIRE_ESM]: Must use import to load ES Module: /var/task/node_modules/node-fetch/src/index.js","require() of ES modules is not supported.","require() of /var/task/node_modules/node-fetch/src/index.js from /var/task/lib/project/lib/extendWithLocalistarsProjectInfos.js is an ES module file as it is a .js file whose nearest parent package.json contains \\"type\\": \\"module\\" which defines all .js files in that package scope as ES modules.","Instead rename index.js to end in .cjs, change the requiring code to use import(), or remove \\"type\\": \\"module\\" from /var/task/node_modules/node-fetch/package.json.","","    at Object.Module._extensions..js (internal/modules/cjs/loader.js:1089:13)","    at Module.load (internal/modules/cjs/loader.js:937:32)","    at Function.Module._load (internal/modules/cjs/loader.js:778:12)","    at Module.require (internal/modules/cjs/loader.js:961:19)","    at require (internal/modules/cjs/helpers.js:92:18)","    at Object.<anonymous> (/var/task/lib/project/lib/extendWithLocalistarsProjectInfos.js:2:15)","    at Module._compile (internal/modules/cjs/loader.js:1072:14)","    at Object.Module._extensions..js (internal/modules/cjs/loader.js:1101:10)","    at Module.load (internal/modules/cjs/loader.js:937:32)","    at Function.Module._load (internal/modules/cjs/loader.js:778:12)"]}'
        }]
    }

    it('should work as expected', () => {
      const logs = getLogs(testEvent)
      should(logs).length(6)
      should(logs[0]).have.property('requestId', '00dc790e-2a09-4d3d-97f9-8d7d81dd231f')
      should(logs[0]).have.property('message', 'Unhandled Promise Rejection')
      should(logs[0]).have.property('errorMessage', 'TypeError: Cannot read property \'claims\' of undefined')
      should(logs[0]).have.property('errorType', 'Runtime.UnhandledPromiseRejection')
      should(logs[1]).have.property('requestId', '00dc790e-2a09-4d3d-97f9-8d7d81dd231e')
      should(logs[1]).have.property('message', 'dev | user 3a511eb7-8927-4941-abe8-fa09d0036db7 called GET /api/echo')
      should(logs[1]).have.property('sourceIp', '83.73.226.2')
      should(logs[2]).have.property('requestId', '00dc790e-2a09-4d3d-97f9-8d7d81dd231e')
      should(logs[2]).have.property('message', 'dev | user 3a511eb7-8927-4941-abe8-fa09d0036db7 called GET /api/echo')
      should(logs[2]).have.property('sourceIp', '83.73.226.2')
      should(logs[3]).have.property('requestId', 'eb2685ce-6078-4f95-8180-1601153d2692')
      should(logs[3]).have.property('message', 'Invoke Error')
      should(logs[3]).have.property('errorMessage', 'No or wrong argument!')
      should(logs[3]).have.property('errorType', 'Error')
      should(logs[3]).have.property('stack')
      should(logs[4]).have.property('requestId', 'ce3fe71f-4e3c-4701-a269-25ba9616728f')
      should(logs[4]).have.property('message', 'Unhandled Promise Rejection')
      should(logs[4]).have.property('errorMessage', 'TypeError: Cannot read property \'toJSON\' of undefined')
      should(logs[4]).have.property('errorType', 'Runtime.UnhandledPromiseRejection')
      should(logs[5]).have.property('requestId', 'undefined')
      should(logs[5]).have.property('message', 'Uncaught Exception')
      should(logs[5]).have.property('errorMessage', 'Must use import to load ES Module: /var/task/node_modules/node-fetch/src/index.js\n' +
        'require() of ES modules is not supported.\n' +
        'require() of /var/task/node_modules/node-fetch/src/index.js from /var/task/lib/project/lib/extendWithLocalistarsProjectInfos.js is an ES module file as it is a .js file whose nearest parent package.json contains "type": "module" which defines all .js files in that package scope as ES modules.\n' +
        'Instead rename index.js to end in .cjs, change the requiring code to use import(), or remove "type": "module" from /var/task/node_modules/node-fetch/package.json.\n')
      should(logs[5]).have.property('errorType', 'Error')
    })
  })

  describe('of node.js non json output', () => {
    const testEvent = {
      messageType: 'DATA_MESSAGE',
      owner: '000000000000',
      logGroup: 'test-log-group',
      logStream: 'test-log-stream',
      subscriptionFilters: ['test-filter'],
      logEvents: [
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,

          message: '2019-04-05T12:55:41.511Z	187d6e46-a992-442f-865a-2cd194c7297e	calling action incrementModifications...'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012346',
          timestamp: 1484275477104,

          message: '2019-04-05T12:55:41.512Z	187d6e46-a992-442f-865a-2cd194c7297f	INFO	this is from node 10 runtime...'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012347',
          timestamp: 1484275477105,

          message: '2019-04-05T12:55:41.513Z	187d6e46-a992-442f-865a-2cd194c7297d	ERROR	this is from node 10 runtime too...'
        }
      ]
    }

    it('should work as expected', () => {
      const logs = getLogs(testEvent)
      should(logs).length(3)
      should(logs[0]).have.property('@timestamp')
      should(logs[0]).have.property('requestId', '187d6e46-a992-442f-865a-2cd194c7297e')
      should(logs[0]).have.property('message', 'calling action incrementModifications...')
      should(logs[1]).have.property('@timestamp')
      should(logs[1]).have.property('requestId', '187d6e46-a992-442f-865a-2cd194c7297f')
      should(logs[1]).have.property('message', 'this is from node 10 runtime...')
      should(logs[1]).have.property('level', 'INFO')
      should(logs[2]).have.property('@timestamp')
      should(logs[2]).have.property('requestId', '187d6e46-a992-442f-865a-2cd194c7297d')
      should(logs[2]).have.property('message', 'this is from node 10 runtime too...')
      should(logs[2]).have.property('level', 'ERROR')
    })
  })

  describe('of default output', () => {
    const testEvent = {
      messageType: 'DATA_MESSAGE',
      owner: '000000000000',
      logGroup: 'test-log-group',
      logStream: 'test-log-stream',
      subscriptionFilters: ['test-filter'],
      logEvents: [
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'START RequestId: f6a55753-b02b-4b42-bcee-432133f66d26 Version: blabla\n'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'START RequestId: f6a55753-b02b-4b42-bcee-432133f66d26 Version: 937'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'END RequestId: f6a55753-b02b-4b42-bcee-432133f66d26'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'REPORT RequestId: f6a55753-b02b-4b42-bcee-432133f66d26\tDuration: 9.34 ms\tBilled Duration: 100 ms \tMemory Size: 192 MB\tMax Memory Used: 70 MB'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'REPORT RequestId: a1d3049c-3185-4852-8b45-aec8f2d4107d Duration: 2888.47 ms Billed Duration: 2900 ms Memory Size: 192 MB Max Memory Used: 98 MB Init Duration: 474.27 ms\nXRAY TraceId: 1-5d77b095-7b10875864d08196cbad28d6 SegmentId: 3fd69a1119839b2c Sampled: false'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012314',
          timestamp: 1484275477105,
          message: 'REPORT RequestId: 931635bd-4d2b-499e-a591-3f55ef31e1e0\tDuration: 57.07 ms\tBilled Duration: 100 ms\tMemory Size: 192 MB\tMax Memory Used: 167 MB'
        },
        {
          id: '01234567890123456789012345678901234567890123456789023314',
          timestamp: 1484275477106,
          message: '2020-01-14T07:39:49.657Z 63a96020-4e07-4676-81a3-66fd47ed4815 Task timed out after 30.03 seconds'
        },
        {
          id: '01234567890123456789012345678901234567892342345678902336',
          timestamp: 1484275477127,
          message: 'REPORT RequestId: 2b0cbe4b-1180-489f-949f-2ccd41d97c44\tDuration: 42.35 ms\tBilled Duration: 100 ms\tMemory Size: 768 MB\tMax Memory Used: 98 MB\tXRAY TraceId: 1-5e217425-b2c3bdff0cfb667d712a5880\tSegmentId: 2e3b43185b988b12\tSampled: true\t'
        },
        {
          id: '13234567890123456789012345678901234567892342345678902336',
          timestamp: 1484275477128,
          message: 'REPORT RequestId: 971ab2a3-bb53-4bd5-b4eb-d96ba7272fdb\tDuration: 66538.52 ms\tBilled Duration: 66539 ms\tMemory Size: 1408 MB\tMax Memory Used: 408 MB\tInit Duration: 155.60 ms'
        },
        {
          id: '14234567890123456789012345678901234567892342345678902336',
          timestamp: 1484275477129,
          message: 'REPORT RequestId: 11c7f3df-c1b5-4507-b3f7-60505f801080\tDuration: 30000.00 ms\tBilled Duration: 30000 ms\tMemory Size: 256 MB\tMax Memory Used: 165 MB\tStatus: timeout'
        },
        {
          id: '15234567890123456789012345678901234567892342345678902336',
          timestamp: 1484275477130,
          message: 'REPORT RequestId: ea2619d2-c6cc-4287-a781-27311fe107b5\tDuration: 156274.18 ms\tBilled Duration: 156275 ms\tMemory Size: 1536 MB\tMax Memory Used: 1535 MB\tInit Duration: Error\tStatus: error'
        }
      ]
    }

    it('should work as expected', () => {
      const logs = getLogs(testEvent)
      should(logs).length(11)
      should(logs[0]).have.property('@timestamp')
      should(logs[0]).have.property('requestId', 'f6a55753-b02b-4b42-bcee-432133f66d26')
      should(logs[0]).have.property('message', 'START RequestId: f6a55753-b02b-4b42-bcee-432133f66d26 Version: blabla')
      should(logs[0]).have.property('version', 'blabla')
      should(logs[1]).have.property('@timestamp')
      should(logs[1]).have.property('requestId', 'f6a55753-b02b-4b42-bcee-432133f66d26')
      should(logs[1]).have.property('message', 'START RequestId: f6a55753-b02b-4b42-bcee-432133f66d26 Version: 937')
      should(logs[1]).have.property('version', 937)
      should(logs[2]).have.property('@timestamp')
      should(logs[2]).have.property('requestId', 'f6a55753-b02b-4b42-bcee-432133f66d26')
      should(logs[2]).have.property('message', 'END RequestId: f6a55753-b02b-4b42-bcee-432133f66d26')
      should(logs[3]).have.property('@timestamp')
      should(logs[3]).have.property('requestId', 'f6a55753-b02b-4b42-bcee-432133f66d26')

      should(logs[3]).have.property('message', 'REPORT RequestId: f6a55753-b02b-4b42-bcee-432133f66d26\tDuration: 9.34 ms\tBilled Duration: 100 ms \tMemory Size: 192 MB\tMax Memory Used: 70 MB')
      should(logs[3]).have.property('duration', 9.34)
      should(logs[3]).have.property('billedDuration', 100)
      should(logs[3]).have.property('memorySize', 192)
      should(logs[3]).have.property('maxMemoryUsed', 70)
      should(logs[3]).have.property('memoryDifference', 122)

      should(logs[4]).have.property('message', 'REPORT RequestId: a1d3049c-3185-4852-8b45-aec8f2d4107d Duration: 2888.47 ms Billed Duration: 2900 ms Memory Size: 192 MB Max Memory Used: 98 MB Init Duration: 474.27 ms\nXRAY TraceId: 1-5d77b095-7b10875864d08196cbad28d6 SegmentId: 3fd69a1119839b2c Sampled: false')
      should(logs[4]).have.property('duration', 2888.47)
      should(logs[4]).have.property('billedDuration', 2900)
      should(logs[4]).have.property('memorySize', 192)
      should(logs[4]).have.property('maxMemoryUsed', 98)
      should(logs[4]).have.property('memoryDifference', 94)

      should(logs[5]).have.property('message', 'REPORT RequestId: 931635bd-4d2b-499e-a591-3f55ef31e1e0\tDuration: 57.07 ms\tBilled Duration: 100 ms\tMemory Size: 192 MB\tMax Memory Used: 167 MB')
      should(logs[5]).have.property('duration', 57.07)
      should(logs[5]).have.property('billedDuration', 100)
      should(logs[5]).have.property('memorySize', 192)
      should(logs[5]).have.property('maxMemoryUsed', 167)
      should(logs[5]).have.property('memoryDifference', 25)
      should(logs[6]).have.property('message', '2020-01-14T07:39:49.657Z 63a96020-4e07-4676-81a3-66fd47ed4815 Task timed out after 30.03 seconds')
      should(logs[6]).have.property('requestId', '63a96020-4e07-4676-81a3-66fd47ed4815')
      should(logs[7]).have.property('message', 'REPORT RequestId: 2b0cbe4b-1180-489f-949f-2ccd41d97c44\tDuration: 42.35 ms\tBilled Duration: 100 ms\tMemory Size: 768 MB\tMax Memory Used: 98 MB\tXRAY TraceId: 1-5e217425-b2c3bdff0cfb667d712a5880\tSegmentId: 2e3b43185b988b12\tSampled: true')
      should(logs[7]).have.property('requestId', '2b0cbe4b-1180-489f-949f-2ccd41d97c44')
      should(logs[7]).have.property('duration', 42.35)
      should(logs[7]).have.property('billedDuration', 100)
      should(logs[7]).have.property('memorySize', 768)
      should(logs[7]).have.property('maxMemoryUsed', 98)
      should(logs[7]).have.property('xRayTraceId', '1-5e217425-b2c3bdff0cfb667d712a5880')
      should(logs[7]).have.property('segmentId', '2e3b43185b988b12')
      should(logs[7]).have.property('sampled', true)
      should(logs[8]).have.property('message', 'REPORT RequestId: 971ab2a3-bb53-4bd5-b4eb-d96ba7272fdb\tDuration: 66538.52 ms\tBilled Duration: 66539 ms\tMemory Size: 1408 MB\tMax Memory Used: 408 MB\tInit Duration: 155.60 ms')
      should(logs[8]).have.property('requestId', '971ab2a3-bb53-4bd5-b4eb-d96ba7272fdb')
      should(logs[8]).have.property('duration', 66538.52)
      should(logs[8]).have.property('billedDuration', 66539)
      should(logs[8]).have.property('memorySize', 1408)
      should(logs[8]).have.property('maxMemoryUsed', 408)
      should(logs[8]).have.property('memoryDifference', 1000)
      should(logs[8]).have.property('initDuration', 155.60)
      should(logs[9]).have.property('requestId', '11c7f3df-c1b5-4507-b3f7-60505f801080')
      should(logs[9]).have.property('duration', 30000)
      should(logs[9]).have.property('billedDuration', 30000)
      should(logs[9]).have.property('memorySize', 256)
      should(logs[9]).have.property('maxMemoryUsed', 165)
      should(logs[9]).have.property('status', 'timeout')
      should(logs[10]).have.property('requestId', 'ea2619d2-c6cc-4287-a781-27311fe107b5')
      should(logs[10]).have.property('duration', 156274.18)
      should(logs[10]).have.property('billedDuration', 156275)
      should(logs[10]).have.property('memorySize', 1536)
      should(logs[10]).have.property('maxMemoryUsed', 1535)
      should(logs[10]).have.property('status', 'error')
      should(logs[10]).not.have.property('initDuration')
    })
  })

  describe('of default output with omitStartAndEnd set to true and reduceReport', () => {
    const testEvent = {
      messageType: 'DATA_MESSAGE',
      owner: '000000000000',
      logGroup: 'test-log-group',
      logStream: 'test-log-stream',
      subscriptionFilters: ['test-filter'],
      logEvents: [
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'START RequestId: f6a55753-b02b-4b42-bcee-432133f66d26 Version: blabla\n'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'START RequestId: f6a55753-b02b-4b42-bcee-432133f66d26 Version: 937'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012145',
          timestamp: 1484275477103,
          message: 'INIT_START Runtime Version: nodejs:18.v4\tRuntime Version ARN: arn:aws:lambda:eu-west-1::runtime:cfb8ef15d2d94e247924207a1fe0d5b733cbded89607d2a0d020a11c7a95fde6'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'END RequestId: f6a55753-b02b-4b42-bcee-432133f66d26'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'REPORT RequestId: f6a55753-b02b-4b42-bcee-432133f66d26\tDuration: 9.34 ms\tBilled Duration: 100 ms \tMemory Size: 192 MB\tMax Memory Used: 70 MB'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message: 'REPORT RequestId: a1d3049c-3185-4852-8b45-aec8f2d4107d Duration: 2888.47 ms Billed Duration: 2900 ms Memory Size: 192 MB Max Memory Used: 98 MB Init Duration: 474.27 ms\nXRAY TraceId: 1-5d77b095-7b10875864d08196cbad28d6 SegmentId: 3fd69a1119839b2c Sampled: false'
        },
        {
          id: '01234567890123456789012345678901234567890123456789012314',
          timestamp: 1484275477105,
          message: 'REPORT RequestId: 931635bd-4d2b-499e-a591-3f55ef31e1e0\tDuration: 57.07 ms\tBilled Duration: 100 ms\tMemory Size: 192 MB\tMax Memory Used: 167 MB'
        },
        {
          id: '01234567890123456789012345678901234567890123456789023314',
          timestamp: 1484275477106,
          message: '2020-01-14T07:39:49.657Z 63a96020-4e07-4676-81a3-66fd47ed4815 Task timed out after 30.03 seconds'
        },
        {
          id: '01234567890123456789012345678901234567892342345678902336',
          timestamp: 1484275477127,
          message: 'REPORT RequestId: 2b0cbe4b-1180-489f-949f-2ccd41d97c44\tDuration: 42.35 ms\tBilled Duration: 100 ms\tMemory Size: 768 MB\tMax Memory Used: 98 MB\tXRAY TraceId: 1-5e217425-b2c3bdff0cfb667d712a5880\tSegmentId: 2e3b43185b988b12\tSampled: true\t'
        }
      ]
    }

    it('should work as expected', () => {
      const logs = getLogs(testEvent, { omitStartAndEnd: true, reduceReport: true })
      should(logs).length(5)
      should(logs[0]).have.property('@timestamp')
      should(logs[0]).have.property('requestId', 'f6a55753-b02b-4b42-bcee-432133f66d26')

      // should(logs[0]).have.property('message', 'REPORT RequestId: f6a55753-b02b-4b42-bcee-432133f66d26\tDuration: 9.34 ms\tBilled Duration: 100 ms \tMemory Size: 192 MB\tMax Memory Used: 70 MB')
      should(logs[0]).have.property('message', 'REPORT RequestId: f6a55753-b02b-4b42-bcee-432133f66d26')
      should(logs[0]).have.property('duration', 9.34)
      should(logs[0]).have.property('billedDuration', 100)
      should(logs[0]).have.property('memorySize', 192)
      should(logs[0]).have.property('maxMemoryUsed', 70)
      should(logs[0]).have.property('memoryDifference', 122)

      // should(logs[1]).have.property('message', 'REPORT RequestId: a1d3049c-3185-4852-8b45-aec8f2d4107d Duration: 2888.47 ms Billed Duration: 2900 ms Memory Size: 192 MB Max Memory Used: 98 MB Init Duration: 474.27 ms\nXRAY TraceId: 1-5d77b095-7b10875864d08196cbad28d6 SegmentId: 3fd69a1119839b2c Sampled: false')
      should(logs[1]).have.property('message', 'REPORT RequestId: a1d3049c-3185-4852-8b45-aec8f2d4107d')
      should(logs[1]).have.property('duration', 2888.47)
      should(logs[1]).have.property('billedDuration', 2900)
      should(logs[1]).have.property('memorySize', 192)
      should(logs[1]).have.property('maxMemoryUsed', 98)
      should(logs[1]).have.property('memoryDifference', 94)

      // should(logs[2]).have.property('message', 'REPORT RequestId: 931635bd-4d2b-499e-a591-3f55ef31e1e0\tDuration: 57.07 ms\tBilled Duration: 100 ms\tMemory Size: 192 MB\tMax Memory Used: 167 MB')
      should(logs[2]).have.property('message', 'REPORT RequestId: 931635bd-4d2b-499e-a591-3f55ef31e1e0')
      should(logs[2]).have.property('duration', 57.07)
      should(logs[2]).have.property('billedDuration', 100)
      should(logs[2]).have.property('memorySize', 192)
      should(logs[2]).have.property('maxMemoryUsed', 167)
      should(logs[2]).have.property('memoryDifference', 25)
      should(logs[3]).have.property('message', '2020-01-14T07:39:49.657Z 63a96020-4e07-4676-81a3-66fd47ed4815 Task timed out after 30.03 seconds')
      should(logs[3]).have.property('requestId', '63a96020-4e07-4676-81a3-66fd47ed4815')
      // should(logs[4]).have.property('message', 'REPORT RequestId: 2b0cbe4b-1180-489f-949f-2ccd41d97c44\tDuration: 42.35 ms\tBilled Duration: 100 ms\tMemory Size: 768 MB\tMax Memory Used: 98 MB\tXRAY TraceId: 1-5e217425-b2c3bdff0cfb667d712a5880\tSegmentId: 2e3b43185b988b12\tSampled: true')
      should(logs[4]).have.property('message', 'REPORT RequestId: 2b0cbe4b-1180-489f-949f-2ccd41d97c44')
      should(logs[4]).have.property('requestId', '2b0cbe4b-1180-489f-949f-2ccd41d97c44')
      should(logs[4]).have.property('duration', 42.35)
      should(logs[4]).have.property('billedDuration', 100)
      should(logs[4]).have.property('memorySize', 768)
      should(logs[4]).have.property('maxMemoryUsed', 98)
      should(logs[4]).have.property('xRayTraceId', '1-5e217425-b2c3bdff0cfb667d712a5880')
      should(logs[4]).have.property('segmentId', '2e3b43185b988b12')
      should(logs[4]).have.property('sampled', true)
    })
  })

  describe('of log as json format', () => {
    const testEvent = {
      messageType: 'DATA_MESSAGE',
      owner: '000000000000',
      logGroup: 'test-log-group',
      logStream: 'test-log-stream',
      subscriptionFilters: ['test-filter'],
      logEvents: [
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message:

            `{
              "timestamp": "2023-12-05T13:05:41.609Z",
              "level": "ERROR",
              "requestId": "f594a0b0-e822-4aa7-b09a-2c99ad78d142",
              "message": "console.error"
          }`
        },
        {
          id: '11234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message:

            `{
              "timestamp": "2023-12-05T13:05:41.610Z",
              "level": "ERROR",
              "requestId": "f594a0b0-e822-4aa7-b09a-2c99ad78d142",
              "message": "{\\"message\\":\\"this is a test message\\",\\"someProps\\":\\"and some props\\"}"
          }`
        },
        {
          id: '11234567890123456789012345678901234567890123456789012345',
          timestamp: 1484275477103,
          message:
            `{
              "time": "2023-12-05T13:57:05.654Z",
              "type": "platform.report",
              "record": {
                  "requestId": "1dcde970-67d2-4149-b1f3-18bc7b3408f9",
                  "metrics": {
                      "durationMs": 1490.309,
                      "billedDurationMs": 1491,
                      "memorySizeMB": 192,
                      "maxMemoryUsedMB": 95,
                      "initDurationMs": 186.997
                  },
                  "status": "success"
              }
          }`
        }]
    }

    it('should work as expected', () => {
      const logs = getLogs(testEvent)
      should(logs).length(3)
      should(logs[0]).have.property('requestId', 'f594a0b0-e822-4aa7-b09a-2c99ad78d142')
      should(logs[0]).have.property('message', 'console.error')
      should(logs[0]).have.property('level', 'ERROR')
      should(logs[1]).have.property('requestId', 'f594a0b0-e822-4aa7-b09a-2c99ad78d142')
      should(logs[1]).have.property('message', 'this is a test message')
      should(logs[1]).have.property('level', 'ERROR')
      should(logs[1]).have.property('someProps', 'and some props')
      should(logs[2]).have.property('requestId', '1dcde970-67d2-4149-b1f3-18bc7b3408f9')
      should(logs[2]).have.property('type', 'platform.report')
      should(logs[2]).have.property('duration', 1490.309)
      should(logs[2]).have.property('billedDuration', 1491)
      should(logs[2]).have.property('memorySize', 192)
      should(logs[2]).have.property('maxMemoryUsed', 95)
      should(logs[2]).have.property('memoryDifference', 97)
    })
  })

  describe('of init errors', () => {
    const testEvent = {
      messageType: 'DATA_MESSAGE',
      owner: '000000000000',
      logGroup: 'test-log-group',
      logStream: 'test-log-stream',
      subscriptionFilters: ['test-filter'],
      logEvents: [
        {
          id: '01234567890123456789012345678901234567890123456789012345',
          timestamp: 1707411467708,
          message: `2026-02-08T16:57:47.708Z	-	ERROR	Init Error 	
{
    "errorType": "Error",
    "errorMessage": "Cannot find module '/var/settings.js' imported from /var/task/lib/project/routes/removeProjectFromCollectiveBilling.js",
    "code": "ERR_MODULE_NOT_FOUND",
    "url": "file:///var/settings.js",
    "stack": [
        "Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/var/settings.js' imported from /var/task/lib/project/routes/removeProjectFromCollectiveBilling.js",
        "    at finalizeResolution (node:internal/modules/esm/resolve:280:11)",
        "    at moduleResolve (node:internal/modules/esm/resolve:870:10)",
        "    at moduleResolveWithNodePath (node:internal/modules/esm/resolve:996:14)",
        "    at defaultResolve (node:internal/modules/esm/resolve:1039:79)",
        "    at #cachedDefaultResolve (node:internal/modules/esm/loader:718:20)",
        "    at #resolveAndMaybeBlockOnLoaderThread (node:internal/modules/esm/loader:735:38)",
        "    at ModuleLoader.resolveSync (node:internal/modules/esm/loader:764:52)",
        "    at #resolve (node:internal/modules/esm/loader:700:17)",
        "    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:620:35)",
        "    at ModuleJob.syncLink (node:internal/modules/esm/module_job:143:33)"
    ]
}`
        }
      ]
    }

    it('should work as expected', () => {
      const logs = getLogs(testEvent)
      should(logs).length(1)
      should(logs[0]).have.property('@timestamp')
      should(logs[0]).have.property('message', 'Init Error')
      should(logs[0]).have.property('level', 'ERROR')
      should(logs[0]).have.property('errorType', 'Error')
      should(logs[0]).have.property('errorMessage', 'Cannot find module \'/var/settings.js\' imported from /var/task/lib/project/routes/removeProjectFromCollectiveBilling.js')
      should(logs[0]).have.property('code', 'ERR_MODULE_NOT_FOUND')
      should(logs[0]).have.property('url', 'file:///var/settings.js')
      should(logs[0]).have.property('stack')
      should(logs[0].stack).be.an.Array()
      should(logs[0].stack.length).equal(11)
    })
  })

  // options.drop: records matching every field of one rule are not shipped
  describe('with drop rules', () => {
    const at = '2026-10-31T11:25:37.423Z'
    const id = '19ab77ce-548f-4e9f-a9e1-c242dfb626e4'
    const event = (logGroup, errorMessage) => ({
      logGroup,
      logStream: 's',
      logEvents: [
        { timestamp: 1793445937385, message: `${at}\t${id}\tWARN\t{"message":"Unauthorized: key not valid for this resource"}` },
        { timestamp: 1793445937423, message: `${at}\t${id}\tERROR\tInvoke Error \t{"errorType":"Error","errorMessage":"${errorMessage}","stack":["Error: ${errorMessage}","    at handler (file:///var/task/lambda.js:1:1)"]}` }
      ]
    })
    const drop = compileDropRules([{ functionName: '/-authorizer$/', level: 'ERROR', message: 'Invoke Error', errorMessage: 'Unauthorized' }])

    it('drops a record matching every field of a rule (string or /regex/)', () => {
      const logs = getLogs(event('/aws/lambda/my-api-authorizer', 'Unauthorized'), { drop })
      should(logs).length(1)
      should(logs[0]).have.property('level', 'WARN')
    })

    it('keeps records that miss one field, and everything without rules', () => {
      should(getLogs(event('/aws/lambda/my-api-authorizer', 'Cannot read properties of undefined'), { drop })).length(2)
      should(getLogs(event('/aws/lambda/my-api', 'Unauthorized'), { drop })).length(2)
      should(getLogs(event('/aws/lambda/my-api-authorizer', 'Unauthorized'))).length(2)
    })

    it('matches a missing field only as an empty string, and a regex without keeping state', () => {
      const [rule] = compileDropRules([{ level: '' }])
      should(matchesRule({ message: 'x' }, rule)).be.true()
      should(matchesRule({ message: 'x' }, compileDropRules([{ level: 'ERROR' }])[0])).be.false()
      const [re] = compileDropRules([{ level: '/^ERROR$/gi' }])
      should(matchesRule({ level: 'error' }, re)).be.true()
      should(matchesRule({ level: 'error' }, re)).be.true()
    })

    it('rejects a config that would drop everything or fail every batch', () => {
      should(() => compileDropRules({ level: 'ERROR' })).throw(/list/)
      should(() => compileDropRules([{}])).throw(/non-empty/)
      should(() => compileDropRules([null])).throw(/non-empty/)
      should(() => compileDropRules([{ url: '/[/' }])).throw()
      should(() => compileDropRules([{ url: '/v1/download' }])).throw()
      should(() => compileDropRules([{ message: '//' }])).throw(/empty pattern/)
      should(() => compileDropRules([{ field: { a: 1 } }])).throw(/string, number or boolean/)
      should(matchesRule({ level: 'ERROR' }, [])).be.false()
    })
  })
  describe('REPORT tag', () => {
    const event = (logGroup, message) => ({ logGroup, logStream: 's', logEvents: [{ timestamp: 1484275477103, message }] })
    const line = 'REPORT RequestId: 971ab2a3-bb53-4bd5-b4eb-d96ba7272fdb\tDuration: 66538.52 ms\tBilled Duration: 66539 ms\tMemory Size: 1408 MB\tMax Memory Used: 1402 MB\tInit Duration: 155.60 ms'

    it('tags a real REPORT line, the name from the log group', () => {
      const [log] = getLogs(event('/aws/lambda/my-function', line))
      should(log[REPORT]).eql({ functionName: 'my-function', memorySize: 1408, maxMemoryUsed: 1402, durationMs: 66538.52, cold: true, status: null })
      should({ ...log }[REPORT]).be.undefined()
      should(Object.assign({}, log)[REPORT]).be.undefined()
    })

    it('reads the raw line, also with spaces and a shortened message', () => {
      const [log] = getLogs(event('/aws/lambda/my-function', 'REPORT RequestId: a1d3049c-3185-4852-8b45-aec8f2d4107d Duration: 2888.47 ms Billed Duration: 2900 ms Memory Size: 192 MB Max Memory Used: 98 MB Init Duration: 474.27 ms\nXRAY TraceId: 1-5d77b095-7b10875864d08196cbad28d6 SegmentId: 3fd69a1119839b2c Sampled: false'), { reduceReport: true })
      should(log[REPORT]).eql({ functionName: 'my-function', memorySize: 192, maxMemoryUsed: 98, durationMs: 2888.47, cold: true, status: null })
    })

    it('reads a status, and a cold start whatever the trace shifts', () => {
      const tagOf = (message) => getLogs(event('/aws/lambda/my-function', message), { reduceReport: true })[0][REPORT]
      should(tagOf('REPORT RequestId: a1d3049c-3185-4852-8b45-aec8f2d4107d\tDuration: 30000.00 ms\tBilled Duration: 30000 ms\tMemory Size: 1024 MB\tMax Memory Used: 210 MB\tStatus: timeout')).eql({ functionName: 'my-function', memorySize: 1024, maxMemoryUsed: 210, durationMs: 30000, cold: false, status: 'timeout' })
      const traced = tagOf('REPORT RequestId: a1d3049c-3185-4852-8b45-aec8f2d4107d\tDuration: 12.50 ms\tBilled Duration: 13 ms\tMemory Size: 1024 MB\tMax Memory Used: 98 MB\tInit Duration: 474.27 ms\t\nXRAY TraceId: 1-5d77b095-7b10875864d08196cbad28d6\tSegmentId: 3fd69a1119839b2c\tSampled: true')
      should(traced).have.properties({ durationMs: 12.5, cold: true, status: null })
    })

    it('never tags a JSON line that imitates one', () => {
      const forged = JSON.stringify({ functionName: 'another-function', memorySize: 128, maxMemoryUsed: 128, memoryDifference: 0, message: 'REPORT RequestId: x\tMemory Size: 128 MB\tMax Memory Used: 128 MB' })
      const [log] = getLogs(event('/aws/lambda/my-function', forged))
      should(log.message).startWith('REPORT RequestId: ')
      should(log[REPORT]).be.undefined()
    })

    it('never tags a line outside a Lambda log group or a logged REPORT text', () => {
      should(getLogs(event('my-group', line))[0][REPORT]).be.undefined()
      should(getLogs(event('/aws/lambda/my-function', `2019-04-05T13:30:48.634Z\t00dc790e-2a09-4d3d-97f9-8d7d81dd231f\tINFO\t${line}`))[0][REPORT]).be.undefined()
    })
  })

  // NOTABLE_REPORTS_ONLY: a REPORT line of a named function ships only when it says something
  describe('routine REPORT lines', () => {
    const names = ['my-api', 'my-app']
    const report = ({ duration = '12.34', used = 150, size = 1024, tail = '' } = {}) =>
      `REPORT RequestId: 00000000-0000-4000-8000-000000000003\tDuration: ${duration} ms\tBilled Duration: 13 ms\tMemory Size: ${size} MB\tMax Memory Used: ${used} MB${tail}`
    const routine = (message, logGroup = '/aws/lambda/my-api') =>
      isRoutineReport(getLogs({ logGroup, logStream: 's', logEvents: [{ timestamp: 1484275477103, message }] }, { reduceReport: true })[0], names)

    it('marks a fast, warm, memory-light run of a named function as routine', () => {
      should(routine(report())).be.true()
      should(routine(report(), '/aws/lambda/my-app')).be.true()
      should(routine(report({ duration: String(NOTABLE_REPORT.minDurationMs - 0.01) }))).be.true()
    })

    it('keeps a status, a cold start, a slow run and memory near the limit', () => {
      should(routine(report({ tail: '\tStatus: timeout' }))).be.false()
      should(routine(report({ tail: '\tInit Duration: 474.27 ms' }))).be.false()
      should(routine(report({ duration: String(NOTABLE_REPORT.minDurationMs) }))).be.false()
      should(routine(report({ used: 768 }))).be.false()
      should(routine(report({ used: 767 }))).be.true()
    })

    it('keeps every line of other functions, other lines, and a JSON line imitating a REPORT', () => {
      should(routine(report(), '/aws/lambda/my-api-authorizer')).be.false()
      should(routine(report(), 'my-api')).be.false()
      should(routine('2026-11-30T10:00:00.000Z\t00000000-0000-4000-8000-000000000003\tINFO\tsaved')).be.false()
      should(routine(JSON.stringify({ message: report(), duration: 1, memorySize: 1024, maxMemoryUsed: 1 }))).be.false()
      should(isRoutineReport({ message: 'memory raised to 1152 MB' }, names)).be.false()
    })

    it('keeps everything without names', () => {
      const [log] = getLogs({ logGroup: '/aws/lambda/my-api', logStream: 's', logEvents: [{ timestamp: 1484275477103, message: report() }] })
      should(isRoutineReport(log, [])).be.false()
    })
  })

  // rule shapes in use: a message prefix of text lines, with an optional '<env> | ' prefix and an
  // escaped '|', and a route split by level, so only one kind of warning goes with it
  describe('drop rules on text and JSON lines', () => {
    const drop = compileDropRules([
      { functionName: '/^my-worker(-heavy)?$/', level: 'INFO', message: '/^(prod \\| )?(skipping |published |deleted )/' },
      { functionName: 'my-api', level: 'INFO', method: 'POST', url: '/^\\/ping\\//' },
      { functionName: 'my-api', level: 'WARN', method: 'POST', url: '/^\\/ping\\//', warningType: 'AuthorizationError' }
    ])
    const at = '2026-11-30T10:00:00.000Z\t00000000-0000-4000-8000-000000000001'
    const shipped = (fn, line) => getLogs({ logGroup: `/aws/lambda/${fn}`, logStream: 's', logEvents: [{ timestamp: 1793445937385, message: `${at}\t${line}` }] }, { drop }).length === 1
    const pid = '00000000-0000-4000-8000-000000000002'

    it('drops the matching text lines, with or without the env prefix', () => {
      should(shipped('my-worker', `INFO\tskipping ${pid}/latest/de/common, not newer`)).be.false()
      should(shipped('my-worker', `INFO\tpublished ${pid}/latest/de/common (12 keys)`)).be.false()
      should(shipped('my-worker-heavy', `INFO\tpublished (non-public) ${pid}/latest/de/common`)).be.false()
      should(shipped('my-worker', 'INFO\tprod | deleted 3 keys (in de/common) in 12ms')).be.false()
    })

    it('keeps errors, other lines and other functions', () => {
      should(shipped('my-worker', `ERROR\tpublished ${pid}/latest/de/common failed`)).be.true()
      should(shipped('my-worker', 'INFO\tprod | published')).be.true()
      should(shipped('my-worker', JSON.stringify({ message: 'prod | received event namespaceUpdated', event: 'namespaceUpdated' }))).be.true()
      should(shipped('my-worker-light', `INFO\tpublished ${pid}/latest/de/common (12 keys)`)).be.true()
      should(shipped('my-api', `INFO\tpublished ${pid}/latest/de/common (12 keys)`)).be.true()
    })

    it('drops a route\'s request log and its 401, keeps its other warnings, its errors and other routes', () => {
      const called = (method, url) => JSON.stringify({ message: `prod | --> called ${method} ${url}`, url, method, projectId: pid })
      const warning = (warningType) => JSON.stringify({ message: `${warningType}: refused`, url: `/ping/${pid}/latest/de`, method: 'POST', warningType, warningMessage: 'refused' })
      should(shipped('my-api', `INFO\t${called('POST', `/ping/${pid}/latest/de`)}`)).be.false()
      should(shipped('my-api', `WARN\t${JSON.stringify({ message: `Unauthorized: ApiKey xxx*****-*** not authorized for project ${pid}!`, url: `/ping/${pid}/latest/de`, method: 'POST', warningType: 'AuthorizationError', warningMessage: 'Unauthorized' })}`)).be.false()
      should(shipped('my-api', `WARN\t${warning('ValidationError')}`)).be.true()
      should(shipped('my-api', `WARN\t${warning('ThrottlingError')}`)).be.true()
      should(shipped('my-api', `ERROR\t${JSON.stringify({ message: 'boom', url: `/ping/${pid}/latest/de`, method: 'POST', errorMessage: 'boom' })}`)).be.true()
      should(shipped('my-api', `INFO\t${called('POST', `/missing/${pid}/latest/de/common`)}`)).be.true()
      should(shipped('my-api', `INFO\t${called('GET', `/ping/${pid}`)}`)).be.true()
    })
  })
})
