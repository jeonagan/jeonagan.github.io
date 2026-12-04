## 1. 들어가며

이번 미션의 목표는 시간 복잡도와 점근 표기법을 이해하고, 입력 크기를 통해 허용 가능한 알고리즘의 복잡도를 판단하는 것이다. 이를 위해 정올 문제 8개에 대해 단순한 풀이와 개선한 풀이를 모두 구현하고, 실제 제출 결과와 시간 복잡도를 비교했다.

학습하고 적용한 주요 알고리즘은 누적 합, 투 포인터, 단조 스택, 이분 탐색, LIS, 세그먼트 트리와 펜윅 트리이다.

---

## 2. 시간 복잡도와 점근 표기법

### 2.1. 시간 복잡도

시간 복잡도는 알고리즘이 문제를 해결하는 데 걸리는 시간을 입력 크기 $n$에 따른 연산 횟수로 나타낸 성능 지표이다.

실제 실행 시간은 컴퓨터 성능, 프로그래밍 언어, 컴파일러와 실행 환경에 따라 달라진다. 따라서 알고리즘을 비교할 때는 정확한 시간보다 입력 크기가 증가함에 따라 연산 횟수가 얼마나 빠르게 증가하는지를 살펴본다.

### 2.2. 점근 표기법

점근 표기법은 입력 크기 $n$이 충분히 커졌을 때 알고리즘의 연산 횟수가 증가하는 정도를 나타내는 방법이다. 정확한 연산 횟수보다 증가율에 초점을 맞추므로 상수 계수와 영향이 작은 낮은 차수의 항은 제외한다.

#### Big-O 표기법

Big-O는 함수 증가율의 점근적 상한을 나타낸다.

$$
f(n)=O(g(n))
$$

양의 상수 $c$, $n_0$가 존재하여 모든 $n \ge n_0$에서 다음 조건을 만족한다.

$$
0 \le f(n) \le c \cdot g(n)
$$

#### Big-Ω 표기법

Big-Ω는 함수 증가율의 점근적 하한을 나타낸다.

$$
f(n)=\Omega(g(n))
$$

양의 상수 $c$, $n_0$가 존재하여 모든 $n \ge n_0$에서 다음 조건을 만족한다.

$$
0 \le c \cdot g(n) \le f(n)
$$

#### Big-Θ 표기법

Big-Θ는 함수 증가율의 점근적으로 정확한 범위를 나타낸다.

$$
f(n)=\Theta(g(n))
$$

양의 상수 $c_1$, $c_2$, $n_0$가 존재하여 모든 $n \ge n_0$에서 다음 조건을 만족한다.

$$
0 \le c_1g(n) \le f(n) \le c_2g(n)
$$

즉, $f(n)$이 $O(g(n))$이면서 동시에 $\Omega(g(n))$이면 $\Theta(g(n))$으로 표현할 수 있다.

---

## 3. 시간 복잡도 계산 규칙

시간 복잡도는 다음 순서로 계산한다.

1. 입력 크기 $n$에 따른 핵심 연산 횟수를 $T(n)$으로 나타낸다.
2. 증가율에 영향을 주지 않는 상수 계수를 제거한다.
3. 입력이 커질수록 영향이 작아지는 낮은 차수의 항을 제거한다.

예를 들어 연산 횟수가 `3n`이라면 다음과 같이 정리된다.

$$
T(n)=3n \Rightarrow O(n)
$$

여러 차수의 항이 존재하면 가장 빠르게 증가하는 항만 남긴다.

$$
T(n)=n^2+3n+10 \Rightarrow O(n^2)
$$

### 3.1. 대표 시간 복잡도

일반적인 시간 복잡도를 빠른 순서대로 나열하면 다음과 같다.

$$
O(1) < O(\log n) < O(n) < O(n\log n) < O(n^2) < O(2^n) < O(n!)
$$

| 복잡도 | 대표 사례 |
| --- | --- |
| `O(1)` | 배열의 특정 원소 접근 |
| `O(log n)` | 이분 탐색 |
| `O(n)` | 배열 한 번 순회 |
| `O(n log n)` | 효율적인 정렬, 이분 탐색 기반 LIS |
| `O(n²)` | 모든 원소 쌍 비교 |
| `O(2ⁿ)` | 부분집합 완전 탐색 |
| `O(n!)` | 모든 순열 탐색 |

---

## 4. 재귀 알고리즘과 마스터 정리

재귀 알고리즘은 큰 문제를 같은 구조를 가진 더 작은 문제로 나누고 자기 자신을 호출하여 해결하는 알고리즘이다.

재귀 알고리즘의 시간 복잡도는 재귀 호출 횟수와 각 호출에서 수행하는 연산량을 이용해 점화식으로 표현한다. 예를 들어 입력을 절반으로 줄여 한 번 재귀 호출하고 각 단계에서 상수 시간의 작업을 수행한다면 다음과 같다.

$$
T(n)=T\left(\frac{n}{2}\right)+O(1)
$$

입력이 1이 될 때까지 약 `log₂n`번 호출되므로 시간 복잡도는 `O(log n)`이다.

### 4.1. 마스터 정리

마스터 정리는 다음 형태의 재귀 점화식에서 시간 복잡도를 구하는 방법이다.

$$
T(n)=aT\left(\frac{n}{b}\right)+f(n)
$$

| 기호 | 의미 |
| --- | --- |
| `a` | 한 번의 호출에서 생성되는 하위 문제의 개수 |
| `n/b` | 각 하위 문제의 입력 크기 |
| `f(n)` | 문제를 나누고 결과를 합치는 추가 작업량 |
| $n^{\log_b a}$ | 전체 재귀 호출에서 발생하는 기준 작업량 |

$f(n)$과 $n^{\log_b a}$의 증가율을 비교하면 다음과 같이 정리할 수 있다.

| 경우 | 조건 | 시간 복잡도 |
| --- | --- | --- |
| 재귀 호출 비용이 더 큼 | $f(n)$이 더 느리게 증가 | $O(n^{\log_b a})$ |
| 두 비용의 증가율이 같음 | 같은 비율로 증가 | $O(n^{\log_b a}\log n)$ |
| 추가 작업 비용이 더 큼 | $f(n)$이 더 빠르게 증가 | $O(f(n))$ |

---

## 5. 분할 상환 분석

분할 상환 분석은 여러 연산을 연속으로 수행할 때 전체 비용을 연산 횟수로 나누어 연산 한 번의 평균 비용을 구하는 방법이다. 확률에 기반한 평균 시간 복잡도와 달리, 가능한 연산의 전체 흐름을 대상으로 비용을 분석한다.

예를 들어 동적 배열은 공간이 부족할 때 더 큰 배열을 만들고 기존 원소를 복사하므로 특정 삽입 연산에는 `O(n)`이 필요하다. 그러나 매번 복사가 발생하는 것은 아니며 `n`번의 삽입에 필요한 전체 비용은 `O(n)`이다. 따라서 삽입 한 번의 분할 상환 시간 복잡도는 `O(1)`이다.

단조 스택에서도 원소 하나가 스택에 최대 한 번 들어가고 최대 한 번 나오므로, 반복문이 중첩되어 보이더라도 전체 연산 수는 `O(n)`이다.

---

## 6. 입력 제한으로 허용 복잡도 추정하기

알고리즘 문제에서는 입력 크기와 시간 제한을 이용해 허용 가능한 시간 복잡도를 대략 추정할 수 있다. 일반적으로 시간 제한이 1초라면 약 `10⁸`번의 단순 연산을 기준으로 생각한다.

다만 이는 절대적인 기준이 아니다. 프로그래밍 언어, 연산 종류, 상수 계수와 실행 환경에 따라 실제 실행 시간은 달라질 수 있다.

| 입력 크기 | 고려할 수 있는 복잡도 |
| --- | --- |
| `n ≤ 10` | `O(n!)` |
| `n ≤ 20~25` | `O(2ⁿ)` |
| `n ≤ 400~500` | `O(n³)` |
| `n ≤ 10⁴` | `O(n²)` |
| `n ≤ 10⁵~10⁶` | `O(n log n)` |
| `n ≤ 10⁷~10⁸` | `O(n)` |
| 매우 큰 입력 | `O(log n)`, `O(1)` |

---

## 7. 실습 문제 최적화

각 문제는 먼저 직관적인 단순 풀이를 구현한 뒤, 입력 제한을 만족하도록 알고리즘을 개선했다. 단순 풀이의 시간 초과와 개선한 풀이의 정답 결과를 함께 기록하여 차이를 비교했다.

### 7.1. 정올 3135 — 구간의 합 구하기(1D)

#### 단순한 풀이

각 쿼리마다 시작 위치부터 끝 위치까지 직접 순회해 합을 계산한다. 구간의 길이가 최대 `N`이므로 쿼리 하나에 `O(N)`, 전체에는 `O(NQ)`가 필요하다.

<details>
<summary>단순한 풀이 코드</summary>

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> numbers(N + 1);

    for (int i = 1; i <= N; i++) cin >> numbers[i];

    int Q;
    cin >> Q;
    while (Q--) {
        int s, e;
        cin >> s >> e;

        long long result = 0;
        for (int i = s; i <= e; i++) result += numbers[i];
        cout << result << '\n';
    }
}
```

</details>

![3135 단순한 풀이 시간 초과](/assets/images/time-complexity/3135-naive-tle.png)

#### 개선한 풀이: 누적 합

`prefix[i]`를 1번부터 `i`번 원소까지의 합으로 정의한다. 구간 `[s, e]`의 합은 다음 식으로 구할 수 있다.

$$
prefix[e]-prefix[s-1]
$$

누적 합을 만드는 데 `O(N)`, 각 쿼리를 처리하는 데 `O(1)`이 필요하므로 전체 시간 복잡도는 `O(N+Q)`이다.

<details>
<summary>개선한 풀이 코드</summary>

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> prefix(N + 1, 0);

    for (int i = 1; i <= N; i++) {
        long long value;
        cin >> value;
        prefix[i] = prefix[i - 1] + value;
    }

    int Q;
    cin >> Q;
    while (Q--) {
        int s, e;
        cin >> s >> e;
        cout << prefix[e] - prefix[s - 1] << '\n';
    }
}
```

</details>

![3135 누적 합 풀이 정답](/assets/images/time-complexity/3135-optimized-accepted.png)

| 구분 | 단순한 풀이 | 개선한 풀이 |
| --- | --- | --- |
| 알고리즘 | 구간 직접 순회 | 누적 합 |
| 전처리 | 없음 | `O(N)` |
| 쿼리당 복잡도 | `O(N)` | `O(1)` |
| 전체 복잡도 | `O(NQ)` | `O(N+Q)` |
| 제출 결과 | 시간 초과, 50점, 2,000ms | 정답, 100점, 504ms |

### 7.2. 정올 1836 — 최대 연속 부분합

#### 단순한 풀이

모든 시작점과 끝점을 선택하고 각 구간의 합을 계산한다. 누적하면서 구간 합을 계산해도 모든 구간을 확인해야 하므로 `O(N²)`이 필요하다.

<details>
<summary>단순한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<int> numbers(N);
    for (int &number : numbers) cin >> number;

    long long answer = 0;
    for (int start = 0; start < N; start++) {
        long long sum = 0;
        for (int end = start; end < N; end++) {
            sum += numbers[end];
            answer = max(answer, sum);
        }
    }

    cout << answer << '\n';
}
```

</details>

![1836 단순한 풀이 시간 초과](/assets/images/time-complexity/1836-naive-tle.png)

#### 개선한 풀이: 카데인 알고리즘

현재 위치에서 끝나는 최대 부분합이 음수가 되면 이후 구간에 도움이 되지 않는다. 따라서 현재 원소부터 다시 시작할지, 이전 구간에 현재 원소를 이어 붙일지를 매 위치에서 결정한다.

배열을 한 번만 순회하므로 시간 복잡도는 `O(N)`이다.

<details>
<summary>개선한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;

    long long current = 0;
    long long answer = 0;

    for (int i = 0; i < N; i++) {
        long long value;
        cin >> value;
        current = max(0LL, current + value);
        answer = max(answer, current);
    }

    cout << answer << '\n';
}
```

</details>

![1836 카데인 알고리즘 풀이 정답](/assets/images/time-complexity/1836-optimized-accepted.png)

| 구분 | 단순한 풀이 | 개선한 풀이 |
| --- | --- | --- |
| 알고리즘 | 모든 연속 구간 확인 | 카데인 알고리즘 |
| 시간 복잡도 | `O(N²)` | `O(N)` |
| 제출 결과 | 시간 초과, 38점, 1,000ms | 정답, 100점, 12ms |

### 7.3. 정올 2306 — 두 용액

#### 단순한 풀이

서로 다른 두 용액의 모든 조합을 확인하고 합의 절댓값이 가장 작은 쌍을 찾는다. 가능한 쌍이 약 `N²/2`개이므로 시간 복잡도는 `O(N²)`이다.

<details>
<summary>단순한 풀이 코드</summary>

```cpp
#include <cstdlib>
#include <iostream>
#include <limits>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> solution(N);
    for (long long &value : solution) cin >> value;

    long long best = numeric_limits<long long>::max();
    long long first = 0, second = 0;

    for (int i = 0; i < N; i++) {
        for (int j = i + 1; j < N; j++) {
            long long sum = solution[i] + solution[j];
            if (llabs(sum) < best) {
                best = llabs(sum);
                first = solution[i];
                second = solution[j];
            }
        }
    }

    if (first > second) swap(first, second);
    cout << first << ' ' << second << '\n';
}
```

</details>

![2306 단순한 풀이 시간 초과](/assets/images/time-complexity/2306-naive-tle.png)

#### 개선한 풀이: 정렬과 투 포인터

배열을 정렬한 뒤 가장 작은 값과 가장 큰 값을 가리키는 두 포인터를 사용한다. 합이 음수이면 합을 키우기 위해 왼쪽 포인터를 이동하고, 합이 양수이면 합을 줄이기 위해 오른쪽 포인터를 이동한다.

정렬에 `O(N log N)`, 포인터 이동에 `O(N)`이 필요하므로 전체 시간 복잡도는 `O(N log N)`이다.

<details>
<summary>개선한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <limits>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> solution(N);
    for (long long &value : solution) cin >> value;
    sort(solution.begin(), solution.end());

    int left = 0, right = N - 1;
    long long best = numeric_limits<long long>::max();
    long long first = 0, second = 0;

    while (left < right) {
        long long sum = solution[left] + solution[right];
        if (llabs(sum) < best) {
            best = llabs(sum);
            first = solution[left];
            second = solution[right];
        }

        if (sum < 0) left++;
        else if (sum > 0) right--;
        else break;
    }

    cout << first << ' ' << second << '\n';
}
```

</details>

![2306 투 포인터 풀이 정답](/assets/images/time-complexity/2306-optimized-accepted.png)

| 구분 | 단순한 풀이 | 개선한 풀이 |
| --- | --- | --- |
| 알고리즘 | 모든 두 원소 조합 | 정렬과 투 포인터 |
| 시간 복잡도 | `O(N²)` | `O(N log N)` |
| 제출 결과 | 시간 초과, 50점, 1,000ms | 정답, 100점, 22ms |

### 7.4. 정올 1809 — 탑

#### 단순한 풀이

각 탑에서 왼쪽으로 이동하며 자신보다 높은 첫 번째 탑을 찾는다. 최악의 경우 각 탑마다 앞의 모든 탑을 확인하므로 `O(N²)`이다.

<details>
<summary>단순한 풀이 코드</summary>

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<int> height(N + 1);
    for (int i = 1; i <= N; i++) cin >> height[i];

    for (int i = 1; i <= N; i++) {
        int receiver = 0;
        for (int j = i - 1; j >= 1; j--) {
            if (height[j] > height[i]) {
                receiver = j;
                break;
            }
        }
        cout << receiver << ' ';
    }
}
```

</details>

![1809 단순한 풀이 시간 초과](/assets/images/time-complexity/1809-naive-tle.png)

#### 개선한 풀이: 단조 스택

현재 탑보다 낮은 탑은 이후 탑의 신호를 받을 후보가 될 수 없으므로 스택에서 제거한다. 제거가 끝난 뒤 스택의 맨 위에는 현재 신호를 가장 먼저 수신할 수 있는 탑이 남는다.

각 탑은 스택에 한 번 들어가고 최대 한 번 제거되므로 전체 시간 복잡도는 `O(N)`이다.

<details>
<summary>개선한 풀이 코드</summary>

```cpp
#include <iostream>
#include <stack>
#include <utility>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    stack<pair<int, int>> towers;

    for (int i = 1; i <= N; i++) {
        int height;
        cin >> height;

        while (!towers.empty() && towers.top().second < height) {
            towers.pop();
        }

        cout << (towers.empty() ? 0 : towers.top().first) << ' ';
        towers.push({i, height});
    }
}
```

</details>

![1809 단조 스택 풀이 정답](/assets/images/time-complexity/1809-optimized-accepted.png)

| 구분 | 단순한 풀이 | 개선한 풀이 |
| --- | --- | --- |
| 알고리즘 | 왼쪽 방향 직접 탐색 | 단조 감소 스택 |
| 시간 복잡도 | `O(N²)` | `O(N)` |
| 제출 결과 | 시간 초과, 60점, 1,000ms | 정답, 100점, 28ms |

### 7.5. 정올 1214 — 히스토그램

#### 단순한 풀이

각 막대를 기준으로 좌우를 탐색하여 현재 높이 이상이 유지되는 최대 너비를 구한다. 모든 막대에서 좌우 탐색이 발생할 수 있으므로 시간 복잡도는 `O(N²)`이다.

<details>
<summary>단순한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> height(N);
    for (long long &value : height) cin >> value;

    long long answer = 0;
    for (int i = 0; i < N; i++) {
        int left = i;
        int right = i;

        while (left > 0 && height[left - 1] >= height[i]) left--;
        while (right + 1 < N && height[right + 1] >= height[i]) right++;

        answer = max(answer, height[i] * (right - left + 1));
    }

    cout << answer << '\n';
}
```

</details>

![1214 단순한 풀이 시간 초과](/assets/images/time-complexity/1214-naive-tle.png)

#### 개선한 풀이: 단조 스택

높이가 증가하는 인덱스를 스택에 저장한다. 더 낮은 막대를 만나면 스택에서 막대를 꺼내면서 해당 높이로 만들 수 있는 최대 너비와 넓이를 계산한다.

각 막대가 한 번 삽입되고 한 번 제거되므로 전체 시간 복잡도는 `O(N)`이다.

<details>
<summary>개선한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> height(N + 1, 0);
    for (int i = 0; i < N; i++) cin >> height[i];

    stack<int> bars;
    long long answer = 0;

    for (int i = 0; i <= N; i++) {
        while (!bars.empty() && height[bars.top()] > height[i]) {
            long long h = height[bars.top()];
            bars.pop();
            int width = bars.empty() ? i : i - bars.top() - 1;
            answer = max(answer, h * width);
        }
        bars.push(i);
    }

    cout << answer << '\n';
}
```

</details>

![1214 단조 스택 풀이 정답](/assets/images/time-complexity/1214-optimized-accepted.png)

| 구분 | 단순한 풀이 | 개선한 풀이 |
| --- | --- | --- |
| 알고리즘 | 각 막대에서 좌우 탐색 | 단조 증가 스택 |
| 시간 복잡도 | `O(N²)` | `O(N)` |
| 제출 결과 | 시간 초과, 72.2점, 1,000ms | 정답, 100점, 11ms |

### 7.6. 정올 4529 — LIS

#### 단순한 풀이

각 위치보다 앞에 있는 원소들을 모두 확인하여 현재 원소로 끝나는 LIS의 길이를 구한다. 이중 반복문이 필요하므로 시간 복잡도는 `O(N²)`이다.

<details>
<summary>단순한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<int> numbers(N);
    vector<int> dp(N, 1);
    for (int &number : numbers) cin >> number;

    int answer = 1;
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < i; j++) {
            if (numbers[j] < numbers[i]) {
                dp[i] = max(dp[i], dp[j] + 1);
            }
        }
        answer = max(answer, dp[i]);
    }

    cout << answer << '\n';
}
```

</details>

![4529 단순한 풀이 시간 초과](/assets/images/time-complexity/4529-naive-tle.png)

#### 개선한 풀이: 좌표 압축과 세그먼트 트리

값의 범위를 좌표 압축한 뒤, 현재 값보다 작은 구간에서 가장 긴 LIS 길이를 세그먼트 트리로 조회한다. 조회한 최댓값에 1을 더해 현재 값의 위치를 갱신한다.

각 원소마다 구간 최댓값 조회와 갱신에 `O(log N)`이 필요하므로 전체 시간 복잡도는 `O(N log N)`이다.

<details>
<summary>개선한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class SegmentTree {
    int size;
    vector<int> tree;

public:
    explicit SegmentTree(int n) : size(1) {
        while (size < n) size *= 2;
        tree.assign(size * 2, 0);
    }

    int query(int left, int right) {
        int result = 0;
        left += size;
        right += size;

        while (left <= right) {
            if (left % 2 == 1) result = max(result, tree[left++]);
            if (right % 2 == 0) result = max(result, tree[right--]);
            left /= 2;
            right /= 2;
        }
        return result;
    }

    void update(int index, int value) {
        index += size;
        tree[index] = max(tree[index], value);
        while (index > 1) {
            index /= 2;
            tree[index] = max(tree[index * 2], tree[index * 2 + 1]);
        }
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<int> numbers(N);
    vector<int> compressed;
    for (int &number : numbers) cin >> number;

    compressed = numbers;
    sort(compressed.begin(), compressed.end());
    compressed.erase(unique(compressed.begin(), compressed.end()), compressed.end());

    SegmentTree tree(compressed.size());
    int answer = 0;

    for (int number : numbers) {
        int index = lower_bound(compressed.begin(), compressed.end(), number) - compressed.begin();
        int length = (index == 0 ? 0 : tree.query(0, index - 1)) + 1;
        tree.update(index, length);
        answer = max(answer, length);
    }

    cout << answer << '\n';
}
```

</details>

![4529 세그먼트 트리 풀이 정답](/assets/images/time-complexity/4529-optimized-accepted.png)

| 구분 | 단순한 풀이 | 개선한 풀이 |
| --- | --- | --- |
| 알고리즘 | DP로 앞 원소 전체 확인 | 좌표 압축과 세그먼트 트리 |
| 시간 복잡도 | `O(N²)` | `O(N log N)` |
| 제출 결과 | 시간 초과, 50점, 1,000ms | 정답, 100점, 500ms |

### 7.7. 정올 1257 — 전깃줄

#### 단순한 풀이

A 전봇대의 위치를 기준으로 정렬한 뒤, B 전봇대 위치의 LIS를 `O(N²)` DP로 구한다. 전깃줄이 교차하지 않으려면 B 위치도 증가하는 순서여야 한다.

<details>
<summary>단순한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<pair<int, int>> wires(N);
    for (auto &[a, b] : wires) cin >> a >> b;
    sort(wires.begin(), wires.end());

    vector<int> dp(N, 1);
    vector<int> previous(N, -1);
    int last = 0;

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < i; j++) {
            if (wires[j].second < wires[i].second && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
                previous[i] = j;
            }
        }
        if (dp[i] > dp[last]) last = i;
    }

    vector<bool> kept(N, false);
    for (int i = last; i != -1; i = previous[i]) kept[i] = true;

    cout << N - dp[last] << '\n';
    for (int i = 0; i < N; i++) {
        if (!kept[i]) cout << wires[i].first << '\n';
    }
}
```

</details>

![1257 단순한 풀이 시간 초과 1](/assets/images/time-complexity/1257-naive-tle-1.png)
![1257 단순한 풀이 시간 초과 2](/assets/images/time-complexity/1257-naive-tle-2.png)

#### 개선한 풀이: 이분 탐색 기반 LIS와 경로 복원

LIS의 각 길이에 대해 가능한 가장 작은 마지막 값을 저장하고, 이분 탐색으로 현재 값이 들어갈 위치를 찾는다. 각 원소가 LIS의 몇 번째 위치에 들어갔는지도 기록하여 마지막부터 역추적하면 제거할 전깃줄을 복원할 수 있다.

정렬과 LIS 계산에 각각 `O(N log N)`이 필요하므로 전체 시간 복잡도는 `O(N log N)`이다.

<details>
<summary>개선한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<pair<int, int>> wires(N);
    for (auto &[a, b] : wires) cin >> a >> b;
    sort(wires.begin(), wires.end());

    vector<int> tails;
    vector<int> position(N);

    for (int i = 0; i < N; i++) {
        int b = wires[i].second;
        int index = lower_bound(tails.begin(), tails.end(), b) - tails.begin();

        if (index == static_cast<int>(tails.size())) tails.push_back(b);
        else tails[index] = b;

        position[i] = index;
    }

    vector<bool> kept(N, false);
    int target = static_cast<int>(tails.size()) - 1;
    for (int i = N - 1; i >= 0; i--) {
        if (position[i] == target) {
            kept[i] = true;
            target--;
        }
    }

    cout << N - tails.size() << '\n';
    for (int i = 0; i < N; i++) {
        if (!kept[i]) cout << wires[i].first << '\n';
    }
}
```

</details>

![1257 이분 탐색 LIS 풀이 정답](/assets/images/time-complexity/1257-optimized-accepted.png)

| 구분 | 단순한 풀이 | 개선한 풀이 |
| --- | --- | --- |
| 알고리즘 | `O(N²)` LIS DP | 이분 탐색 LIS와 경로 복원 |
| 시간 복잡도 | `O(N²)` | `O(N log N)` |
| 제출 결과 | 시간 초과, 42.9점, 1,000ms | 정답, 100점, 37ms |

### 7.8. 정올 3297 — 구간 합과 값 변경

#### 단순한 풀이

값 변경은 배열의 해당 위치를 직접 바꾸고, 구간 합 명령이 들어올 때마다 구간 전체를 순회한다. 구간 합 한 번에 최악의 경우 `O(N)`이 필요하므로 전체 명령 처리에는 `O(NM)`이 필요할 수 있다.

<details>
<summary>단순한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> numbers(N + 1);
    for (int i = 1; i <= N; i++) cin >> numbers[i];

    int M;
    cin >> M;
    while (M--) {
        int command;
        cin >> command;

        if (command == 1) {
            int index;
            long long value;
            cin >> index >> value;
            numbers[index] = value;
        } else {
            int start, end;
            cin >> start >> end;
            if (start > end) swap(start, end);

            long long sum = 0;
            for (int i = start; i <= end; i++) sum += numbers[i];
            cout << sum << '\n';
        }
    }
}
```

</details>

![3297 단순한 풀이 시간 초과](/assets/images/time-complexity/3297-naive-tle.png)

#### 개선한 풀이: 펜윅 트리

펜윅 트리는 이진수의 최하위 비트인 `i & -i`를 이용해 부분합을 저장한다. 값 변경과 1번부터 특정 위치까지의 누적 합을 모두 `O(log N)`에 처리할 수 있다.

구간 `[s, e]`의 합은 다음과 같이 계산한다.

$$
prefix(e)-prefix(s-1)
$$

초기화와 모든 명령을 포함한 전체 시간 복잡도는 `O((N+M) log N)`이다.

<details>
<summary>개선한 풀이 코드</summary>

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class FenwickTree {
    int size;
    vector<long long> tree;

public:
    explicit FenwickTree(int n) : size(n), tree(n + 1, 0) {}

    void add(int index, long long difference) {
        while (index <= size) {
            tree[index] += difference;
            index += index & -index;
        }
    }

    long long prefixSum(int index) const {
        long long result = 0;
        while (index > 0) {
            result += tree[index];
            index -= index & -index;
        }
        return result;
    }

    long long rangeSum(int left, int right) const {
        return prefixSum(right) - prefixSum(left - 1);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> numbers(N + 1);
    FenwickTree fenwick(N);

    for (int i = 1; i <= N; i++) {
        cin >> numbers[i];
        fenwick.add(i, numbers[i]);
    }

    int M;
    cin >> M;
    while (M--) {
        int command;
        cin >> command;

        if (command == 1) {
            int index;
            long long value;
            cin >> index >> value;
            fenwick.add(index, value - numbers[index]);
            numbers[index] = value;
        } else {
            int start, end;
            cin >> start >> end;
            if (start > end) swap(start, end);
            cout << fenwick.rangeSum(start, end) << '\n';
        }
    }
}
```

</details>

![3297 펜윅 트리 풀이 정답](/assets/images/time-complexity/3297-optimized-accepted.png)

| 구분 | 단순한 풀이 | 개선한 풀이 |
| --- | --- | --- |
| 알고리즘 | 구간 직접 순회 | 펜윅 트리 |
| 갱신 복잡도 | `O(1)` | `O(log N)` |
| 구간 합 복잡도 | `O(N)` | `O(log N)` |
| 전체 복잡도 | 최악 `O(NM)` | `O((N+M) log N)` |
| 제출 결과 | 시간 초과, 30점, 2,000ms | 정답, 100점, 252ms |

---

## 8. 전체 결과 비교

| 문제 | 단순한 풀이 | 개선 알고리즘 | 개선 후 복잡도 | 단순 풀이 결과 | 개선 풀이 결과 |
| --- | --- | --- | --- | --- | --- |
| 3135 | `O(NQ)` | 누적 합 | `O(N+Q)` | 시간 초과, 50점 | 정답, 504ms |
| 1836 | `O(N²)` | 카데인 알고리즘 | `O(N)` | 시간 초과, 38점 | 정답, 12ms |
| 2306 | `O(N²)` | 정렬과 투 포인터 | `O(N log N)` | 시간 초과, 50점 | 정답, 22ms |
| 1809 | `O(N²)` | 단조 스택 | `O(N)` | 시간 초과, 60점 | 정답, 28ms |
| 1214 | `O(N²)` | 단조 스택 | `O(N)` | 시간 초과, 72.2점 | 정답, 11ms |
| 4529 | `O(N²)` | 세그먼트 트리 | `O(N log N)` | 시간 초과, 50점 | 정답, 500ms |
| 1257 | `O(N²)` | 이분 탐색 LIS | `O(N log N)` | 시간 초과, 42.9점 | 정답, 37ms |
| 3297 | 최악 `O(NM)` | 펜윅 트리 | `O((N+M) log N)` | 시간 초과, 30점 | 정답, 252ms |

단순한 풀이도 작은 입력에서는 정답을 구할 수 있었지만, 입력 크기가 커지자 대부분 시간 제한을 넘었다. 반면 문제의 구조에 맞는 자료구조와 알고리즘을 사용한 뒤에는 8개 문제 모두 정답을 받을 수 있었다.

---

## 9. 마무리

이번 미션을 통해 시간 복잡도는 단순히 코드를 작성한 뒤 계산하는 값이 아니라, 문제를 읽는 단계에서부터 풀이 방향을 결정하는 기준이라는 점을 확인했다.

특히 다음 내용을 배울 수 있었다.

- 입력 제한을 먼저 확인하면 사용할 수 있는 알고리즘의 범위를 추정할 수 있다.
- 반복문이 중첩되어 보여도 단조 스택처럼 원소별 총 연산 횟수를 분석해야 하는 경우가 있다.
- 누적 합은 반복되는 구간 합을, 투 포인터는 정렬된 배열의 탐색 범위를 줄인다.
- 이분 탐색과 세그먼트 트리는 `O(N²)` DP를 `O(N log N)`으로 개선할 수 있다.
- 값 변경과 구간 합이 함께 등장하면 펜윅 트리 같은 자료구조가 필요하다.

같은 문제라도 어떤 알고리즘을 선택하는지에 따라 시간 초과와 정답이 나뉘었다. 앞으로는 구현 전에 입력 크기와 예상 연산 횟수를 먼저 계산하고, 제한 안에서 동작할 수 있는 알고리즘을 선택해야겠다.
