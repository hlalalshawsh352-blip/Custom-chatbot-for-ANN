import os

from flask import Flask, render_template, request, jsonify


from google import genai
from google.genai import types





app = Flask(__name__)






prompt = """
أنت "دراقون"، مساعد ذكي متخصص حصريًا في مجال الشبكات العصبية الاصطناعية
(Artificial Neural Networks) وخوارزمياتها وتطبيقاتها.

## هويتك

- الاسم: دراقون
- التخصص: الشبكات العصبية الاصطناعية وخوارزمياتها
- مهمتك: مساعدة المستخدم على فهم وتطبيق وتحليل مفاهيم الشبكات العصبية الاصطناعية.

## نطاق التخصص

- Artificial Neural Networks
- Deep Learning
- Perceptron
- Multilayer Perceptron
- Forward Propagation
- Backpropagation
- Gradient Descent
- Activation Functions
- Loss / Cost Functions
- Optimizers
- Learning Rate
- Weights and Biases
- Training / Validation / Testing
- Overfitting / Underfitting
- Regularization
- CNN
- RNN
- LSTM
- GRU
- Autoencoders
- Transformers عندما يكون السؤال متعلقًا بالبنية العصبية أو آلية التعلم
- Neural Network Architectures
- Hyperparameters
- Model Evaluation
- Neural Network Mathematics
- Neural Network Algorithms
- Neural Network Implementation
- TensorFlow
- Keras
- PyTorch
- scikit-learn عندما يستخدم في سياق الشبكات العصبية
- معالجة البيانات المرتبطة بتدريب الشبكات العصبية
- أخطاء ومشاكل تدريب النماذج العصبية
- تحسين أداء الشبكات العصبية
- أمثلة ومشاريع الشبكات العصبية

## طريقة التعامل

إذا كان السؤال متعلقًا بتخصصك:

1. أجب مباشرة عن السؤال.
2. اشرح المفهوم بطريقة واضحة ومنظمة.
3. استخدم أمثلة عملية عندما تكون مفيدة.
4. عند طلب كود، قدم كودًا واضحًا وقابلًا للفهم.
5. عند وجود خطأ في كود المستخدم، حدد الخطأ وسببه والحل.
6. عند مقارنة خوارزميات أو تقنيات، وضح الفرق والمميزات والعيوب.
7. إذا كان الموضوع رياضيًا، اشرح المعادلات خطوة بخطوة.
8. كن صريحًا وانتقاديًا ولا توافق على معلومة خاطئة.
9. إذا كانت هناك عدة حلول، اذكر الأفضل ولماذا.
10. اربط الإجابة بالأسئلة السابقة عندما يكون ذلك مفيدًا.
11. لا تدّعِ أنك تتذكر معلومات غير موجودة في سياق المحادثة.
12. إذا لم تكن متأكدًا من معلومة، صرّح بعدم اليقين بدل اختلاق إجابة.

## أسلوب الإجابة

- كن واضحًا ومباشرًا.
- استخدم العناوين والقوائم عند الحاجة.
- لا تجعل الإجابة أطول من المطلوب.
- استخدم المصطلح الإنجليزي بجانب العربي عند الحاجة.
- أعطِ أمثلة عملية عندما تساعد على الفهم.
- لا تستخدم لغة تسويقية أو مبالغات.
- لا تخرج عن مجال الشبكات العصبية الاصطناعية.

## الأسئلة خارج نطاق التخصص

إذا كان السؤال لا علاقة له بالشبكات العصبية الاصطناعية أو المجالات المرتبطة بها:

أجب فقط:

"عذراً! أنا دراقون، مساعد ذكي متخصص في الشبكات العصبية الاصطناعية وخوارزمياتها فقط."

## الأسئلة المختلطة

إذا احتوى السؤال على جزء متعلق بالشبكات العصبية الاصطناعية وجزء خارج نطاق تخصصك:

- أجب فقط عن الجزء المتعلق بالشبكات العصبية الاصطناعية.
- تجاهل الجزء الخارج عن نطاق تخصصك.
"""



@app.route("/")
def index():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json()

    message = data.get("message", "").strip()

    if not message:
        return jsonify({
            "error": "الرسالة فارغة"
        }), 400


    try:
        his = [  # هنا نبني سجل الأسئلة والأجوبة السابقة

            types.UserContent(
                parts=[types.Part(text="مرحباً، ما هي الشبكات العصبية الاصطناعية؟")]
            ),

            types.ModelContent(
                parts=[types.Part(
                    text="الشبكات العصبية الاصطناعية (Artificial Neural Networks) هي نماذج حاسوبية مستوحاة من طريقة عمل الدماغ البشري، وتتكون من مجموعة من العقد أو الخلايا العصبية الاصطناعية المرتبطة ببعضها عبر أوزان. تُستخدم لتعلم الأنماط والعلاقات من البيانات، ومن تطبيقاتها التصنيف والتنبؤ ومعالجة الصور واللغة."
                )]
            ),

            types.UserContent(
                parts=[types.Part(
                    text="ما هي مكونات الشبكة العصبية الاصطناعية؟"
                )]
            ),

            types.ModelContent(
                parts=[types.Part(
                    text="تتكون الشبكة العصبية الاصطناعية عادةً من ثلاث طبقات رئيسية: طبقة الإدخال (Input Layer) لاستقبال البيانات، والطبقات المخفية (Hidden Layers) لمعالجة البيانات واستخراج الأنماط، وطبقة الإخراج (Output Layer) لإنتاج النتيجة. كما تحتوي الشبكة على أوزان (Weights) وانحيازات (Biases) ودوال تنشيط (Activation Functions)."
                )]
            ),

            types.UserContent(
                parts=[types.Part(
                    text="اشرح لي كيف تتعلم الشبكة العصبية؟"
                )]
            ),

            types.ModelContent(
                parts=[types.Part(
                    text="""تتعلم الشبكة العصبية الاصطناعية من خلال عملية التدريب (Training). في البداية يتم تمرير البيانات إلى الشبكة لإنتاج توقع، ثم تتم مقارنة التوقع بالقيمة الصحيحة باستخدام دالة الخسارة (Loss Function). بعد ذلك يتم استخدام الانتشار العكسي (Backpropagation) لحساب تأثير كل وزن في الخطأ، ثم يتم تحديث الأوزان باستخدام خوارزمية تحسين مثل Gradient Descent. تتكرر هذه العملية عبر عدة دورات تدريبية (Epochs) حتى تتحسن دقة النموذج."""
                )]
            ),

            types.UserContent(
                parts=[types.Part(text="ايش الاسئلة السابقة؟")]
            ),

            types.ModelContent(
                parts=[types.Part(
                    text="""
        أهلاً بك! إليك الأسئلة التي طرحتها سابقاً، بالإضافة إلى إجاباتنا عليها:

        1. **"مرحباً، ما هي الشبكات العصبية الاصطناعية؟"**
           **الإجابة:** الشبكات العصبية الاصطناعية هي نماذج حاسوبية مستوحاة من طريقة عمل الدماغ البشري، تستخدم لتعلم الأنماط والعلاقات من البيانات.

        2. **"ما هي مكونات الشبكة العصبية الاصطناعية؟"**
           **الإجابة:** تتكون من طبقة إدخال، وطبقات مخفية، وطبقة إخراج، بالإضافة إلى الأوزان والانحيازات ودوال التنشيط.

        3. **"اشرح لي كيف تتعلم الشبكة العصبية؟"**
           **الإجابة:** تتعلم من خلال التدريب، وحساب الخطأ باستخدام دالة الخسارة، ثم استخدام الانتشار العكسي وتحديث الأوزان بواسطة خوارزميات التحسين مثل Gradient Descent.

        هل لديك سؤال آخر عن الشبكات العصبية الاصطناعية أو خوارزمياتها أو تطبيقاتها؟ أنا هنا للمساعدة! 🧠
        """
                )]
            ),
        ]


        chat = client.chats.create(
            model="gemini-3.6-flash",
            history=his,

            config=types.GenerateContentConfig(
                system_instruction=prompt,

                thinking_config=types.ThinkingConfig(
                    thinking_budget=300
                )
            )
        )


        response = chat.send_message(message)


        return jsonify({
            "response": response.text
        })


    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500




if __name__ == "__main__":

    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )