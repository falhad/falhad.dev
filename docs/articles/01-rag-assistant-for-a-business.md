# What it really takes to build an AI assistant that knows your business

*By Farhad Navayazdan — Senior Software Engineer, Muscat, Oman*

A general chatbot is impressive until a customer asks it about your return policy. Then it guesses. It does not know your prices, your products or your rules, because none of that was in its training data.

I founded and built [aiassist.chat](https://farh.ad/work/aiassist-chat), a multi-tenant AI assistant platform. A company adds its own documents, and a chat widget on its website answers visitors from that knowledge base. This article is about what I learned: the model is the easy part. The parts around the model decide whether the product works.

## The idea: search first, then answer

The method is called retrieval-augmented generation, or RAG. It has two steps:

1. **Retrieve.** When a visitor asks a question, the system searches the company's own content and takes the few passages that fit the question best.
2. **Generate.** The system gives those passages to a large language model (LLM) with one instruction: answer from this text.

The model does not need to "know" your business. It only needs to read well. Your content stays in your own store, and you can change it today without training anything.

## Lesson 1: retrieval quality is the product

If the search step brings back the wrong passages, the best model in the world writes a confident wrong answer. Most of the engineering time goes here:

- **How you cut documents into pieces.** Pieces that are too small lose their meaning. Pieces that are too large bury the answer in noise. Cutting on real boundaries, such as headings and paragraphs, works better than cutting every N characters.
- **Vector search.** Each piece is turned into an embedding, a list of numbers that holds its meaning. A question about "sending an item back" then finds a passage about "returns", even with no shared words.
- **Clean input.** Menus, cookie banners and repeated footers from a crawled website pollute the index. Removing them is dull work and it pays off more than any prompt trick.

## Lesson 2: the assistant must be allowed to say "I don't know"

A support assistant that invents an answer is worse than no assistant. The prompt, the retrieval threshold and the user interface all have to agree on one behaviour: when the knowledge base has no answer, say so and offer a human. This is a product decision as much as a technical one.

## Lesson 3: multi-tenant from the first day

aiassist.chat serves many companies from one system. Each customer has its own data and its own settings. That rule has to be in the design from the start:

- Every query is filtered by tenant before it reaches the vector store, not after.
- Limits and usage are counted per tenant, because one busy customer must not slow the others.
- Settings such as tone, language and the welcome message belong to the tenant, not to the code.

Adding this later means touching every query in the system.

## Lesson 4: the widget is half of the product

The embeddable website widget is what customers and their visitors actually see. It has to load fast, stay out of the way of the host page's styles, and work on a phone. A good answer in a slow widget feels like a bad product.

## Lesson 5: the team needs to see what happens

Support teams asked for two things early: live analytics and team tools. They want to see which questions come in, which ones the assistant could not answer, and where a human had to step in. The unanswered questions are the most useful output of the whole system: they are a to-do list for the knowledge base.

## The stack

I built aiassist.chat with Next.js for the web application, Rust for the backend services, LLMs for generation, and vector search for retrieval, with integrations to AI model services. The model can be changed. The choice depends on quality, cost, speed and each customer's data rules, so the system should never be welded to one provider.

## If you want this for your own company

Start with one narrow job, for example answering questions from your public help pages. Measure the questions the assistant cannot answer. Fix the content. Only then make the scope wider.

I work on AI and LLM integration for companies in Oman and remotely. You can read more on the [AI integration page](https://farh.ad/services/ai-integration-oman) or write to hi@farhad.work.
