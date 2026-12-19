/** A037 canonical curriculum. Compact positional source is authoritative; never shift module IDs again.
 * Read this entire file during consolidation. For tutorial delivery inspect the relevant curriculum.
 * Historical filename references in the preserved preamble resolve to the A037 .ts master.
 */
export type ModuleId = `M${number}`;
export type LessonId = `${ModuleId}.L${number}`;
export type TopicId = `${LessonId}.T${number}`;
export type SubtopicId = `${TopicId}.St${number}`;
export type CurriculumId = ModuleId | LessonId | TopicId | SubtopicId;
export type CurriculumNode =
    | {readonly kind: "Module"; readonly id: ModuleId; readonly parent: null; readonly title: string}
    | {readonly kind: "Lesson"; readonly id: LessonId; readonly parent: ModuleId; readonly title: string}
    | {readonly kind: "Topic"; readonly id: TopicId; readonly parent: LessonId; readonly title: string}
    | {readonly kind: "Subtopic"; readonly id: SubtopicId; readonly parent: TopicId; readonly title: string};
export const curriculumPreamble = `# C# & .NET — Technical Interview Preparation
Canonical curriculum A012; representation refactor A035 (2026-12-18). Senior · Lead · Principal | C# 14 / .NET 10

## Authority and grammar
This file is authoritative for canonical teaching titles, order and hierarchy. All behavior (including startup, IDs/aliases, module deferral, teaching, navigation, assessments, state, rendering and validation) is defined in CSharp_Tutorial_Master_Instructions.txt; read that master in full before every tutorial response. M0 — Chat Settings is non-teaching. M1–M21 already include the single historical +1 shift; never shift again. M15 remains listed but is deferred to the separate ASP.NET project unless explicitly requested. No canonical teaching entry has changed.
Module heading = module ID/title. Each following line = next Lesson (L1 onward). Text before \` — \` = Lesson title; \`|\` separates Topics (T1 onward); text before first \`:\` = Topic title; \`;\` separates Subtopics (St1 onward). Sections/Subsections are stable local teaching headings, not pre-enumerated here. No fabricated future headings. IDs use unpadded numeric positions, M/L/T/St/S/Ss. See master §2 for legacy aliases and §17 for chat indexing. Generate short Contents descriptions from titles, not new IDs. Previously unspecified outlines were authored defaults in the original portable edition and remain unchanged. First detailed canonical subtopic: M1.L1.T1.St1 — What is .NET? (original M00.L01.P01.01; prior project M01.L01.P01.01). Startup and all assessment/state behavior: master §§11–13, 17, 20–22.

`;
export const canonicalRows = `### M1 — .NET Fundamentals
The .NET ecosystem — Platform fundamentals:What is .NET?;.NET platform components;Supported programming languages|Application ecosystem:Application frameworks;Cross-platform architecture;.NET implementations
.NET Framework vs. .NET Core vs. modern .NET — Platform evolution:.NET Framework;.NET Core;Modern .NET|Compatibility and support:Platform compatibility;LTS vs. STS
Common Language Runtime (CLR) — Runtime fundamentals:What is CLR?;CLR responsibilities;CoreCLR vs. Mono|Execution pipeline:Assembly loading;Type loading;JIT compilation|Runtime services:Garbage collection;Exception management;Thread management
Common Type System (CTS) — Type fundamentals:What is CTS?;Value and reference types|Runtime semantics:Type identity;Type compatibility
Common Language Specification (CLS) — Interoperability:CLS rules;Public API compliance|Design:Non-CLS types;Compliance attributes
Base Class Library (BCL) — Library architecture:Core APIs;Collections and I/O|Compatibility:Platform APIs;Library contracts
Compilation and execution pipeline — Compilation:Source to IL;Metadata and assemblies|Execution:Loading and verification;Native code generation
Managed vs. unmanaged code — Execution:Managed services;Native code|Interop:P/Invoke;Marshalling and ownership
Assemblies and metadata — Structure:Manifest;Metadata tables|Identity:Assembly references;Versioning
JIT vs. AOT — Compilation:JIT compilation;Ahead-of-time compilation|Trade-offs:Startup and throughput;Dynamic code restrictions
SDK, runtime and CLI — Toolchain:SDK vs. runtime;CLI commands|Deployment:Framework-dependent;Self-contained
Project structure and dependencies — Projects:SDK-style project files;Build properties|Dependencies:Project references;Package references
NuGet and package management — Packages:Restore and resolution;Transitive dependencies|Reliability:Lock files;Package security
Target frameworks and compatibility — Targets:Target framework monikers;Runtime identifiers|Compatibility:Multi-targeting;.NET Standard
### M2 — C# Language Fundamentals
Value vs. reference types — Fundamental differences:Value type vs. reference type semantics;System.ValueType and System.Object;Built-in and custom types;Type classification|Memory allocation:Stack and heap;Value types stored on the heap;References stored on the stack;Object memory layout;Runtime allocation optimizations|Assignment and copying:Value copying;Reference copying;Shallow vs. deep copying;Structs containing reference types|Parameter passing:Passing value types by value;Passing reference types by value;Passing parameters by reference;Mutation vs. reassignment|Default values and initialization:Default values;Zero initialization;Struct constructors;Null references|Mutability and immutability:Mutable value types;Mutable reference types;String immutability;Readonly structs;Defensive copies|Equality and identity:Value equality;Reference equality;Equals vs. ReferenceEquals;Equality operator behavior|Performance considerations:Allocation overhead;Copying overhead;Garbage collection impact;Choosing between class and struct|Technical interview practice:Predict the output;Stack vs. heap misconceptions;Struct copying traps;Reference mutation scenarios;Senior-level interview questions
Type system and conversions — Common Type System (CTS):CTS and CLR type representation;Common Language Specification (CLS);C# aliases vs. .NET types|Implicit conversions:Numeric widening conversions;Implicit reference conversions;Precision loss in implicit conversions|Explicit conversions:Numeric narrowing conversions;Reference casting;InvalidCastException;Checked and unchecked contexts|Type checking and safe casting:is operator;as operator;Pattern matching;Runtime vs. compile-time types|Type conversion APIs:Convert class;Parse and TryParse;IConvertible interface;Culture-sensitive conversions|User-defined conversions:Implicit conversion operators;Explicit conversion operators;Conversion restrictions;Design considerations|Type inference and dynamic typing:var vs. explicit types;object vs. dynamic;Compile-time vs. runtime binding;Overload resolution|Nullable type conversions:Nullable value types;Lifted conversions and operators;Nullable reference types;Null-forgiving operator|Technical interview practice:Predict the output;Numeric overflow scenarios;Casting and inheritance traps;Conversion performance;Senior-level interview questions
Boxing and unboxing — Mechanics:Boxing allocation;Unboxing and type checks|Performance:Interface calls;Generic alternatives
Equality and identity — Semantics:Equals and operators;Reference identity|Contracts:Hash codes;IEquatable and custom equality
Parameter passing semantics — Passing arguments:By value;ref and out;in and ref readonly|Lifetime:Ref returns;Escape analysis
### M3 — Object-Oriented Programming (OOP)
Encapsulation and abstraction — Boundaries:Access modifiers;Properties and invariants|Design:Information hiding;Public contracts
Inheritance and polymorphism — Inheritance:Base and derived classes;Override vs. hiding|Polymorphism:Runtime dispatch;Substitutability
Interfaces vs. abstract classes — Contracts:Interface members;Abstract members|Trade-offs:Default interface methods;Composition and evolution
Virtual method dispatch — Mechanics:Virtual slots;Interface dispatch|Optimization:Devirtualization;Sealed overrides
Composition vs. inheritance — Design:Delegation;Composition|Trade-offs:Coupling;Testability
### M4 — Advanced Type System
Structs and readonly structs — Semantics:Struct copying;Readonly members|Performance:Defensive copies;Layout
Records and immutability — Records:Record classes;Record structs|Semantics:Value equality;With expressions and shallow copies
Tuples and deconstruction — Tuples:ValueTuple;Tuple names|Deconstruction:Patterns;Custom deconstruct methods
Nullable reference types — Analysis:Nullable annotations;Flow analysis|Contracts:Nullability attributes;Suppression
Ref structs — Lifetime:Stack-only restrictions;Ref safety|Applications:Span;Async and iterator restrictions
### M5 — Generics
Generic constraints — Constraints:Type and interface constraints;Constructor constraints|Advanced:Unmanaged and notnull;Allows ref struct
Covariance and contravariance — Variance:Covariant interfaces;Contravariant delegates|Restrictions:Reference conversions;Invariant generic types
Generic runtime implementation — Representation:Reified generic types;Generic metadata|Code generation:Reference-type code sharing;Value-type specialization|Runtime services:Generic dictionaries;Constrained calls|Trade-offs:Code size;JIT and AOT implications
Generic performance — Costs:Boxing avoidance;Specialization|Optimization:Generic algorithms;Benchmarking
### M6 — Collections and Data Structures
Collection internals — Storage:Arrays and List;LinkedList|Behavior:Capacity growth;Enumeration invalidation
Dictionary and hashing — Hash tables:Buckets and entries;Collisions|Contracts:Hash codes;Custom comparers
Complexity analysis — Analysis:Time complexity;Space complexity|Practice:Amortized costs;Collection selection
Immutable collections — Structure:Persistent data structures;Structural sharing|Trade-offs:Builders;Allocation costs
Concurrent collections — Collections:ConcurrentDictionary;ConcurrentQueue|Semantics:Atomic operations;Enumeration and contention
### M7 — Delegates, Events and Closures
Delegate internals — Representation:Method and target;Delegate invocation|Binding:Open and closed delegates;Allocation
Multicast delegates — Invocation:Invocation lists;Return values|Failure:Exception propagation;Combining and removing
Closures and captured variables — Lowering:Display classes;Variable capture|Pitfalls:Loop capture;Allocation and lifetime
Events and memory leaks — Events:Subscription and removal;Event accessors|Lifetime:Publisher retention;Weak subscriptions
### M8 — LINQ and Expression Trees
Deferred execution — Iterators:Lazy evaluation;Yield state machines|Pitfalls:Repeated enumeration;Materialization
IEnumerable vs. IQueryable — Contracts:Enumerable delegates;Queryable expressions|Execution:Local evaluation;Provider boundaries
Expression trees — Representation:Expression nodes;Lambda trees|Manipulation:Visitors;Compilation
Query translation — Providers:Translation pipeline;Unsupported expressions|Execution:SQL semantics;Client evaluation
Performance pitfalls — Costs:Allocations and enumeration;Multiple queries|Optimization:Projection;Materialization strategy
### M9 — Exception Handling
Exception propagation — Mechanics:Stack unwinding;Catch selection|Cleanup:Finally;Rethrow semantics
Exception filters — Filters:When clauses;Evaluation order|Use cases:Logging;Selective handling
Stack traces — Diagnostics:Stack trace preservation;Exception dispatch info|Async:Logical stacks;Inner exceptions
Exception handling performance — Costs:Throwing vs. catching;Hot paths|Design:Try-pattern APIs;Failure contracts
### M10 — Asynchronous Programming
Async state machines — Lowering:State machine fields;Awaiter protocol|Execution:Suspension and resumption;Exception propagation
Task vs. ValueTask — Contracts:Task completion;ValueTask representation|Trade-offs:Allocation;Consumption restrictions
SynchronizationContext — Context:Continuation capture;UI contexts|Server:ASP.NET Core behavior;TaskScheduler interaction
ConfigureAwait — Continuations:Context capture;ConfigureAwait(false)|Design:Library guidance;ExecutionContext distinction
Cancellation — Cooperation:CancellationToken;CancellationTokenSource|Composition:Linked tokens;Timeout and cleanup
Async deadlocks — Causes:Sync-over-async;Context deadlocks|Prevention:Async all the way;Starvation distinction
### M11 — Multithreading and Concurrency
Thread pool — Thread pool fundamentals:What is the .NET thread pool?;Thread lifecycle and reuse;Worker threads and I/O completion;Thread pool vs. dedicated threads|Scheduling and work queues:Global work queue;Local work-stealing queues;Work stealing;TaskScheduler.Default;ExecutionContext propagation|Thread pool management:Minimum and maximum threads;Hill-climbing algorithm;Thread injection;Blocking compensation;Idle thread retirement|Thread pool APIs:ThreadPool.QueueUserWorkItem;ThreadPool.UnsafeQueueUserWorkItem;Task.Run;TaskCreationOptions.LongRunning;ThreadPool configuration APIs|Asynchronous programming:CPU-bound vs. I/O-bound operations;Async/await and thread utilization;Task continuations;ASP.NET Core request processing|Thread pool starvation:What is thread pool starvation?;Sync-over-async;Long-running blocking operations;Starvation vs. deadlock;Preventing starvation|Performance and diagnostics:Scheduling overhead;Thread pool runtime counters;Diagnosing starvation;Thread pool tuning;Production performance scenarios|Technical interview practice:Predict the execution behavior;Identify the performance problem;Thread pool vs. Task vs. Thread;Production troubleshooting;Senior-level interview questions
Race conditions — Correctness:Data races;Atomicity|Prevention:Shared state;Thread confinement
Locking and synchronization — Primitives:Monitor and Lock;SemaphoreSlim|Design:Lock ordering;Contention and deadlocks
Interlocked and volatile — Atomic operations:CompareExchange;Increment|Visibility:Volatile reads and writes;Compound operations
Memory barriers — Memory model:Reordering;Acquire and release|Correctness:Publication;Happens-before relationships
Parallel programming — Parallelism:Parallel.For and PLINQ;Partitioning|Trade-offs:Degree of parallelism;Cancellation and overhead
### M12 — CLR and Runtime Internals
IL and metadata — Representation:IL instructions;Metadata tokens|Inspection:Disassembly;Verification
JIT compilation — Pipeline:Import and optimization;Native code generation|Optimization:Inlining;Bounds-check elimination
Tiered compilation — Tiers:Quick JIT;Optimized code|Feedback:Dynamic PGO;On-stack replacement
Native AOT — Publishing:Static analysis;Trimming|Constraints:Reflection;Dynamic code generation
Assembly loading — Contexts:AssemblyLoadContext;Dependency resolution|Lifetime:Collectible contexts;Unloadability
### M13 — Memory Management
Stack and heap — Storage:Stack frames;Managed heap|Semantics:Inline values;Escape and lifetime
Garbage collection generations — Collection:Generations 0–2;Roots and reachability|Modes:Server vs. workstation GC;Background collection
Large object heap — Allocation:Large objects;Fragmentation|Management:Compaction;Pinned object heap
Disposal and finalization — Ownership:IDisposable;Using declarations|Cleanup:Finalizers;SafeHandle and IAsyncDisposable
Span and Memory — Views:Span and ReadOnlySpan;Memory and ReadOnlyMemory|Lifetime:Ref safety;Async boundaries
Memory leaks — Retention:Static roots;Event subscriptions|Diagnostics:Heap dumps;Root paths
### M14 — Performance Optimization
Allocations — Costs:Allocation rate;Boxing and closures|Reduction:Reuse;Allocation-free APIs
Benchmarking — Methodology:BenchmarkDotNet;Warmup and measurement|Pitfalls:Dead code elimination;Representative workloads
Object pooling — Pools:ArrayPool;ObjectPool|Safety:Ownership;Clearing and returning
Profiling — Tools:CPU sampling;Allocation profiling|Analysis:Flame graphs;Tracing
CPU and memory optimization — CPU:Algorithmic improvements;Cache locality|Memory:Data layout;Allocation and retention
### M15 — ASP.NET Core
Request pipeline — Hosting:Kestrel;Request lifecycle|Execution:Routing;Endpoint execution
Middleware — Composition:Request delegates;Ordering|Design:Short circuiting;Exception handling
Dependency injection lifetimes — Lifetimes:Singleton and scoped;Transient|Pitfalls:Captive dependencies;Disposal and scopes
Filters — MVC filters:Authorization and resource filters;Action and exception filters|Endpoints:Result filters;Endpoint filters
Web API design — Contracts:HTTP semantics;Validation and problem details|Evolution:Versioning;Pagination and idempotency
Authentication and authorization — Identity:Authentication schemes;JWT and cookies|Access:Policies and claims;Resource authorization
### M16 — Entity Framework Core
Change tracking — Tracking:Entity states;Identity resolution|Performance:No-tracking queries;DetectChanges
Query translation — Pipeline:Expression translation;SQL generation|Pitfalls:Client evaluation;Query shape
Loading strategies — Relationships:Eager loading;Explicit and lazy loading|Trade-offs:N+1 queries;Split queries
Transactions — Atomicity:SaveChanges transactions;Explicit transactions|Reliability:Savepoints;Execution strategies
Concurrency — Optimistic concurrency:Concurrency tokens;Conflict detection|Resolution:Retry and merge;Isolation levels
Query optimization — SQL:Indexes and execution plans;Projection|EF costs:Compiled queries;Batching
### M17 — Advanced C#
Reflection — Inspection:Type and member metadata;Binding flags|Execution:Invocation;Caching and trimming
Attributes — Metadata:Attribute declarations;Attribute targets|Consumption:Reflection;Source generators
Dynamic programming — Binding:Dynamic language runtime;Call sites|Trade-offs:Runtime failures;Performance
Expression trees — Construction:Expression factories;Parameter binding|Transformation:Visitors;Compiled delegates
Advanced type system — Types:Generic math;Static abstract interface members|Safety:Ref safety;Variance interactions
Advanced language features — Modern syntax:Pattern matching;Collection expressions|Modern design:Required members;Primary constructors;Extension members
Unsafe code — Memory:Pointers;Fixed and pinning|Safety:Native memory;Bounds and lifetime
Runtime code generation — Generation:Reflection.Emit;DynamicMethod|Alternatives:Source generators;AOT compatibility
### M18 — Software Architecture and Design
SOLID principles — Principles:Single responsibility and open-closed;Liskov substitution|Boundaries:Interface segregation;Dependency inversion
Design patterns — Creation:Factory and builder;Dependency injection|Behavior and structure:Strategy and decorator;Adapter and observer
Clean architecture — Boundaries:Dependency rule;Use cases|Implementation:Ports and adapters;Infrastructure isolation
Domain-driven design (DDD) — Modeling:Entities and value objects;Aggregates|Boundaries:Bounded contexts;Domain events
Command Query Responsibility Segregation (CQRS) — Separation:Commands and queries;Read models|Trade-offs:Consistency;Operational complexity
Event-driven architecture — Events:Domain vs. integration events;Event contracts|Reliability:Outbox;Ordering and replay
### M19 — Distributed Systems
Microservices — Boundaries:Service decomposition;Independent deployment|Trade-offs:Network failures;Data ownership
Messaging — Delivery:Queues and topics;Delivery guarantees|Reliability:Retries and dead letters;Ordering
Caching — Strategies:Cache-aside;Distributed caching|Correctness:Invalidation;Stampede prevention
Idempotency — Semantics:Idempotency keys;Deduplication|Implementation:Atomic persistence;Retry safety
Resilience — Failures:Timeouts and retries;Circuit breakers|Isolation:Bulkheads;Backpressure
Distributed transactions — Consistency:Two-phase commit;Saga patterns|Reliability:Transactional outbox;Compensation
### M20 — Testing and Diagnostics
Unit testing — Fundamentals:Arrange-act-assert;Test isolation|Design:Parameterized tests;Behavior vs. implementation
Integration testing — Infrastructure:WebApplicationFactory;Test databases|Reliability:Test containers;Deterministic cleanup
Mocking — Test doubles:Mocks and stubs;Fakes|Trade-offs:Interaction testing;Over-mocking
Structured logging — Events:Message templates;Log scopes|Operations:Correlation IDs;Sensitive data handling
Distributed tracing — Telemetry:Activity and spans;OpenTelemetry|Analysis:Trace propagation;Sampling
### M21 — Technical Interview Practice
Advanced C# questions — Language:Type semantics;Generics and dispatch|Runtime:GC and JIT;Async and concurrency
Predict the output — Semantics:Copying and equality;Closures|Execution:Async ordering;Exception flow
Identify the bug — Correctness:Race conditions;Lifetime errors|Performance:Allocation traps;Query inefficiencies
Code review — Quality:API contracts;Maintainability|Production:Security boundaries;Reliability
Live coding — Algorithms:Collections and hashing;Complexity|Engineering:Async APIs;Tests and edge cases
System design — Architecture:Requirements and boundaries;Data and messaging|Operations:Scaling and resilience;Observability
Mock technical interviews — Practice:Senior engineering interview;Lead and principal interview|Feedback:Scoring and gaps;Targeted revision
`;
export function originalCurriculum(): string { return curriculumPreamble + "## Canonical curriculum\n" + canonicalRows; }
export function parseCurriculum(source: string = canonicalRows): readonly CurriculumNode[] {
    const result: CurriculumNode[] = [];
    let moduleId: ModuleId | undefined;
    let lesson = 0;
    for (const line of source.split("\n")) {
        if (!line.trim()) continue;
        const heading = /^### (M[1-9]\d*) — (.+)$/.exec(line);
        if (heading) {
            moduleId = heading[1] as ModuleId;
            result.push({kind:"Module", id:moduleId, parent:null, title:heading[2]});
            lesson = 0; continue;
        }
        if (!moduleId) throw new Error("Lesson outside module");
        const delimiter = line.indexOf(" — ");
        if (delimiter < 1) throw new Error(`Invalid lesson: ${line}`);
        const lessonId: LessonId = `${moduleId}.L${++lesson}`;
        result.push({kind:"Lesson",id:lessonId,parent:moduleId,title:line.slice(0,delimiter)});
        line.slice(delimiter+3).split("|").forEach((topic,index) => {
            const colon=topic.indexOf(":");
            if(colon<1) throw new Error(`Invalid topic: ${topic}`);
            const topicId: TopicId=`${lessonId}.T${index+1}`;
            result.push({kind:"Topic",id:topicId,parent:lessonId,title:topic.slice(0,colon)});
            topic.slice(colon+1).split(";").forEach((title,i)=>{
                if(!title.trim()) throw new Error(`Empty subtopic in ${topicId}`);
                result.push({kind:"Subtopic",id:`${topicId}.St${i+1}`,parent:topicId,title});
            });
        });
    }
    return result;
}
export const curriculum = parseCurriculum();
export const nonTeachingModule = {id:"M0",title:"Chat Settings"} as const;
export const deferredModule = "M15" as const;
export const sourceSha256 = "f0493e9652d997896a7d43f8263a920896fad71dba75b944b89c9ca28b716a2c";
